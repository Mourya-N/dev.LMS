package com.lms.notification.constants;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.notification.client.UserClient;
import com.lms.notification.dto.InAppNotificationRequestDTO;
import com.lms.notification.dto.NotificationEvent;
import com.lms.notification.dto.NotificationRequestDTO;
import com.lms.notification.dto.StudentDto;
import com.lms.notification.entity.enums.InAppNotificationType;
import com.lms.notification.entity.enums.NotificationType;
import com.lms.notification.service.InAppNotificationService;
import com.lms.notification.service.NotificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class NotificationEventConsumer {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private InAppNotificationService inAppNotificationService;

    @Autowired
    private UserClient userClient;

    @Autowired
    private ObjectMapper objectMapper;

    @org.springframework.kafka.annotation.KafkaListener(
            topics = "lms-notifications",
            groupId = "lms-notification-group"
    )
    public void listen(String messageJson) {
        log.info("📥 Received Kafka message: {}", messageJson);
        try {
            NotificationEvent event = objectMapper.readValue(messageJson, NotificationEvent.class);
            consume(event);
        } catch (Exception e) {
            log.error("❌ Failed to parse Kafka message: {}", e.getMessage(), e);
        }
    }

    public void consume(NotificationEvent event) {
        log.info("⚙️ Processing consumed event: {}", event);

        // Pre-processing to map compatibility fields from other microservices
        String subject = event.getSubject() != null ? event.getSubject() : event.getTitle();

        // 1. Check if it's a Welcome/Invite email
        if (subject != null && (subject.toLowerCase().contains("welcome") || subject.toLowerCase().contains("invite"))) {
            notificationService.handleWelcomeEmail(event);
            return;
        }

        // 2. Check if it's a Password Reset email
        if (subject != null && (subject.toLowerCase().contains("password reset") || subject.toLowerCase().contains("reset your password"))) {
            notificationService.handlePasswordResetRequest(event);
            return;
        }

        // Determine channel capabilities based on type field
        String typeStr = event.getType();
        boolean isInApp = false;
        boolean isEmail = false;

        if (typeStr != null) {
            typeStr = typeStr.toUpperCase();
            if (typeStr.contains("IN_APP") || typeStr.contains("BOTH")) {
                isInApp = true;
            }
            if (typeStr.contains("EMAIL") || typeStr.contains("BOTH")) {
                isEmail = true;
            }
        } else {
            // Default to in-app if type is null
            isInApp = true;
        }

        // Check if there is a specific functional event type
        String eventType = event.getEventType();
        // If eventType is null, try to extract it from subject/title or fallback to generic
        if (eventType == null && subject != null) {
            String lowerSubject = subject.toLowerCase();
            if (lowerSubject.contains("course")) {
                eventType = "COURSE_ADDED";
            } else if (lowerSubject.contains("assignment") || lowerSubject.contains("quiz")) {
                eventType = "ASSIGNMENT_CREATED";
            } else if (lowerSubject.contains("task")) {
                eventType = "ASSIGNMENT_CREATED"; // treat task as assignment type
            } else if (lowerSubject.contains("live class") || lowerSubject.contains("live")) {
                eventType = "LIVE_CLASS_STARTED";
            } else if (lowerSubject.contains("certificate")) {
                eventType = "CERTIFICATE_GENERATED";
            } else if (lowerSubject.contains("announcement")) {
                eventType = "ANNOUNCEMENT_CREATED";
            } else if (lowerSubject.contains("message")) {
                eventType = "MESSAGE_CREATED";
            }
        }

        // If eventType is still null, check if we can fallback to eventType value
        if (eventType == null) {
            eventType = event.getType(); 
        }

        // If it should go to In-App, we save it as in-app notification
        if (isInApp) {
            if (event.getEventType() == null) {
                event.setEventType(eventType);
            }
            try {
                saveProperInAppNotification(event, eventType);
            } catch (Exception e) {
                log.error("❌ Failed to save proper in-app notification: {}", e.getMessage(), e);
            }
            notificationService.processInAppNotification(event);
        }

        // If it should go to Email and has a valid recipient, we send email
        boolean hasEmailRecipient = (event.getRecipientEmail() != null && !event.getRecipientEmail().isBlank()) || 
                                     (event.getEmail() != null && !event.getEmail().isBlank());
        
        if (isEmail && hasEmailRecipient) {
            NotificationRequestDTO dto = mapToDTO(event);
            if (eventType != null) {
                switch (eventType) {
                    case EventType.STUDENT_REGISTERED ->
                            notificationService.handleStudentRegistered(dto);
                    case EventType.STUDENT_LOGIN ->
                            notificationService.handleStudentLogin(dto);
                    case EventType.EXAM_SCHEDULED ->
                            notificationService.handleExamScheduled(dto);
                    case EventType.EXAM_RESULT_PUBLISHED ->
                            notificationService.handleExamResult(dto);
                    case EventType.ASSIGNMENT_CREATED ->
                            notificationService.handleAssignmentCreated(dto);
                    case EventType.ASSIGNMENT_DUE ->
                            notificationService.handleAssignmentDue(dto);
                    case EventType.HOLIDAY_ANNOUNCED ->
                            notificationService.handleHoliday(dto);
                    case EventType.EVENT_NOTIFICATION ->
                            notificationService.handleEvent(dto);
                    case EventType.SYSTEM_ALERT ->
                            notificationService.handleSystemAlert(dto);
                    case EventType.EMERGENCY_ALERT ->
                            notificationService.handleEmergency(dto);
                    case "COURSE_PURCHASED" ->
                            notificationService.handleCoursePurchased(dto);
                    case "CERTIFICATE_ISSUED" ->
                            notificationService.handleCertificateIssued(dto);
                    default ->
                            notificationService.sendGeneric(dto);
                }
            } else {
                notificationService.sendGeneric(dto);
            }
        }
    }

    private void saveProperInAppNotification(NotificationEvent event, String eventType) {
        log.info("⚙️ Saving proper in-app notification from Kafka event: {}", event);
        List<Long> recipientIds = new ArrayList<>();

        if (event.getUserId() != null) {
            recipientIds.add(event.getUserId());
        } else if (event.getRecipientId() != null) {
            try {
                recipientIds.add(Long.valueOf(event.getRecipientId()));
            } catch (NumberFormatException e) {
                // ignore
            }
        }

        if (recipientIds.isEmpty()) {
            String orgId = event.getInstituteCode() != null ? event.getInstituteCode() : event.getOrganizationId();
            if (orgId != null && !orgId.isBlank()) {
                try {
                    List<StudentDto> students = userClient.getUsersByOrganization(orgId);
                    if (students != null) {
                        recipientIds = students.stream().map(StudentDto::getId).collect(Collectors.toList());
                    }
                } catch (Exception e) {
                    log.error("❌ Failed to resolve students by organization: {}", e.getMessage());
                }
            }
        }

        if (recipientIds.isEmpty()) {
            String courseId = event.getCourseId();
            if (courseId != null && !courseId.isBlank()) {
                try {
                    List<StudentDto> students = userClient.getStudentsByCourse(courseId);
                    if (students != null) {
                        recipientIds = students.stream().map(StudentDto::getId).collect(Collectors.toList());
                    }
                } catch (Exception e) {
                    log.error("❌ Failed to resolve students by course: {}", e.getMessage());
                }
            }
        }

        if (recipientIds.isEmpty()) {
            log.warn("⚠️ No recipients resolved for proper in-app notification from event: {}", event);
            return;
        }

        InAppNotificationType inAppType = mapToInAppNotificationType(eventType);

        String redirectUrl = event.getLink() != null ? event.getLink() : event.getLogin_url();
        if (redirectUrl == null || redirectUrl.isBlank()) {
            redirectUrl = switch (inAppType) {
                case ASSIGNMENT -> "/student/assignments";
                case TASK -> "/student/tasks";
                case QUIZ -> "/student/quizzes";
                case EXAM -> "/student/exams";
                case COURSE -> "/student/courses";
                case LIVE_CLASS -> "/student/live-classes";
                case ANNOUNCEMENT, PINNED_MESSAGE -> "/student/community";
                case CERTIFICATE -> "/student/certificates";
                default -> "/student";
            };
        }

        InAppNotificationRequestDTO requestDTO = InAppNotificationRequestDTO.builder()
                .userIds(recipientIds)
                .title(event.getSubject() != null ? event.getSubject() : (event.getTitle() != null ? event.getTitle() : "New Notification"))
                .message(event.getMessage() != null ? event.getMessage() : "")
                .type(inAppType)
                .referenceId(event.getUserId())
                .redirectUrl(redirectUrl)
                .build();

        inAppNotificationService.createNotifications(requestDTO);
    }

    private InAppNotificationType mapToInAppNotificationType(String eventType) {
        if (eventType == null) {
            return InAppNotificationType.ANNOUNCEMENT;
        }
        try {
            return InAppNotificationType.valueOf(eventType.toUpperCase());
        } catch (IllegalArgumentException e) {
            String upper = eventType.toUpperCase();
            if (upper.contains("ASSIGNMENT")) return InAppNotificationType.ASSIGNMENT;
            if (upper.contains("TASK")) return InAppNotificationType.TASK;
            if (upper.contains("QUIZ")) return InAppNotificationType.QUIZ;
            if (upper.contains("EXAM")) return InAppNotificationType.EXAM;
            if (upper.contains("COURSE")) return InAppNotificationType.COURSE;
            if (upper.contains("LIVE")) return InAppNotificationType.LIVE_CLASS;
            if (upper.contains("PINNED")) return InAppNotificationType.PINNED_MESSAGE;
            if (upper.contains("CERTIFICATE")) return InAppNotificationType.CERTIFICATE;
            return InAppNotificationType.ANNOUNCEMENT;
        }
    }

    private NotificationRequestDTO mapToDTO(NotificationEvent event) {
        NotificationRequestDTO dto = new NotificationRequestDTO();
        
        String email = event.getRecipientEmail() != null ? event.getRecipientEmail() : event.getEmail();
        String name = event.getRecipientName() != null ? event.getRecipientName() : event.getName();
        String message = event.getMessage();
        String title = event.getSubject() != null ? event.getSubject() : event.getTitle();
        
        Long userId = event.getUserId();
        if (userId == null && event.getRecipientId() != null) {
            try {
                userId = Long.valueOf(event.getRecipientId());
            } catch (NumberFormatException e) {
                // ignore
            }
        }

        dto.setUserId(userId);
        dto.setUserType(event.getUserType());
        
        String eventType = event.getEventType() != null ? event.getEventType() : event.getType();
        if (eventType != null) {
            try {
                dto.setNotificationType(NotificationType.valueOf(eventType));
            } catch (Exception e) {
                dto.setNotificationType(NotificationType.BULK_NOTIFICATION);
            }
        } else {
            dto.setNotificationType(NotificationType.BULK_NOTIFICATION);
        }
        
        dto.setChannelType(event.getChannelType());
        dto.setInstituteCode(event.getInstituteCode() != null ? event.getInstituteCode() : event.getOrganizationId());
        dto.setEmail(email);
        dto.setName(name);
        dto.setMessage(message);
        dto.setTitle(title);
        dto.setOrgName(event.getOrganizationName() != null ? event.getOrganizationName() : event.getOrgName());
        dto.setPassword(event.getPlainPassword() != null ? event.getPlainPassword() : event.getPassword());
        dto.setLogin_url(event.getLink() != null ? event.getLink() : event.getLogin_url());
        dto.setCourseName(event.getCourseName());
        dto.setAmount(event.getAmount());
        dto.setPaymentId(event.getPaymentId());
        dto.setOrderId(event.getOrderId());
        dto.setPaymentMethod(event.getPaymentMethod());
        dto.setPaymentDate(event.getPaymentDate());
        dto.setCertificateId(event.getCertificateId());
        dto.setCertificateUrl(event.getCertificateUrl());

        return dto;
    }
}
