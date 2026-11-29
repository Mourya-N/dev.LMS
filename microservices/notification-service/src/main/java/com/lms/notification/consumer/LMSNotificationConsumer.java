package com.lms.notification.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.notification.client.EnrollmentClient;
import com.lms.notification.client.UserClient;
import com.lms.notification.client.CourseClient;
import com.lms.notification.dto.CourseDto;
import java.util.Set;
import java.util.HashSet;
import com.lms.notification.dto.EnrollmentDto;
import com.lms.notification.dto.LMSNotificationEvent;
import com.lms.notification.dto.StudentDto;
import com.lms.notification.dto.InAppNotificationRequestDTO;
import com.lms.notification.entity.enums.InAppNotificationType;
import com.lms.notification.service.InAppNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LMSNotificationConsumer {

    private final ObjectMapper objectMapper;
    private final EnrollmentClient enrollmentClient;
    private final UserClient userClient;
    private final CourseClient courseClient;
    private final InAppNotificationService inAppNotificationService;

    @KafkaListener(topics = "assignment-events", groupId = "lms-notification-group")
    public void consumeAssignmentEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed assignment event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.ASSIGNMENT);
    }

    @KafkaListener(topics = "task-events", groupId = "lms-notification-group")
    public void consumeTaskEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed task event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.TASK);
    }

    @KafkaListener(topics = "quiz-events", groupId = "lms-notification-group")
    public void consumeQuizEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed quiz event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.QUIZ);
    }

    @KafkaListener(topics = "exam-events", groupId = "lms-notification-group")
    public void consumeExamEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed exam event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.EXAM);
    }

    @KafkaListener(topics = "course-events", groupId = "lms-notification-group")
    public void consumeCourseEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed course event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.COURSE);
    }

    @KafkaListener(topics = "liveclass-events", groupId = "lms-notification-group")
    public void consumeLiveClassEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed live class event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.LIVE_CLASS);
    }

    @KafkaListener(topics = "community-events", groupId = "lms-notification-group")
    public void consumeCommunityEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed community event: {}", messageJson);
        try {
            LMSNotificationEvent event = objectMapper.readValue(messageJson, LMSNotificationEvent.class);
            InAppNotificationType targetType = InAppNotificationType.ANNOUNCEMENT;
            if ("PINNED_MESSAGE".equals(event.getEventType())) {
                targetType = InAppNotificationType.PINNED_MESSAGE;
            }
            processEventWithParsed(event, targetType);
        } catch (Exception e) {
            log.error("❌ Failed to process community event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "certificate-events", groupId = "lms-notification-group")
    public void consumeCertificateEvent(String messageJson) {
        log.info("📥 [KAFKA] Consumed certificate event: {}", messageJson);
        processEvent(messageJson, InAppNotificationType.CERTIFICATE);
    }

    private void processEvent(String messageJson, InAppNotificationType defaultType) {
        try {
            LMSNotificationEvent event = objectMapper.readValue(messageJson, LMSNotificationEvent.class);
            processEventWithParsed(event, defaultType);
        } catch (Exception e) {
            log.error("❌ Failed to process event type={}: {}", defaultType, e.getMessage(), e);
            // Don't rethrow - log and move on to avoid DLQ for transient issues
        }
    }

    private void processEventWithParsed(LMSNotificationEvent event, InAppNotificationType notificationType) {
        log.info("⚙️ Processing LMS event: type={}, title={}, courseId={}, userId={}",
                notificationType, event.getTitle(), event.getCourseId(), event.getUserId());

        List<Long> recipientIds = new ArrayList<>();
        String redirectUrl = "";

        // 1. If a specific userId is set (e.g. certificate), use it directly
        if (event.getUserId() != null) {
            recipientIds.add(event.getUserId());
            log.info("✅ Direct userId recipient: {}", event.getUserId());
        }

        switch (notificationType) {
            case ASSIGNMENT:
                if (recipientIds.isEmpty()) {
                    recipientIds = getStudentsByCourseId(event.getCourseId());
                }
                redirectUrl = "/student/assignments";
                if (event.getReferenceId() != null) redirectUrl += "/" + event.getReferenceId();
                break;

            case TASK:
                if (recipientIds.isEmpty()) {
                    recipientIds = getStudentsByCourseId(event.getCourseId());
                }
                redirectUrl = "/student/tasks";
                if (event.getReferenceId() != null) redirectUrl += "/" + event.getReferenceId();
                break;

            case QUIZ:
                if (recipientIds.isEmpty()) {
                    recipientIds = getStudentsByCourseId(event.getCourseId());
                }
                redirectUrl = "/student/quizzes";
                if (event.getReferenceId() != null) redirectUrl += "/" + event.getReferenceId();
                break;

            case EXAM:
                if (recipientIds.isEmpty()) {
                    recipientIds = getStudentsByCourseId(event.getCourseId());
                }
                redirectUrl = "/student/exams";
                if (event.getReferenceId() != null) redirectUrl += "/" + event.getReferenceId();
                break;

            case COURSE:
                if (recipientIds.isEmpty()) {
                    // Fetch enrolled students
                    List<Long> enrolledStudents = getStudentsByCourseId(event.getCourseId());
                    
                    // Fetch organization students if organization ID can be resolved
                    List<Long> orgStudents = new ArrayList<>();
                    if (event.getCourseId() != null && !event.getCourseId().isBlank()) {
                        try {
                            log.info("🔍 Fetching course details for courseId={} to resolve organization ID", event.getCourseId());
                            CourseDto course = courseClient.getCourse(event.getCourseId());
                            if (course != null && course.getOrganizationId() != null) {
                                orgStudents = getStudentsByOrganizationId(course.getOrganizationId());
                            }
                        } catch (Exception e) {
                            log.error("❌ Failed to resolve organization students for courseId={}: {}", event.getCourseId(), e.getMessage());
                        }
                    }
                    
                    // Combine both groups to ensure all receive the notification without duplicates
                    Set<Long> uniqueRecipients = new HashSet<>();
                    uniqueRecipients.addAll(enrolledStudents);
                    uniqueRecipients.addAll(orgStudents);
                    recipientIds = new ArrayList<>(uniqueRecipients);
                }
                redirectUrl = "/student/courses";
                if (event.getCourseId() != null) redirectUrl += "/" + event.getCourseId();
                break;

            case LIVE_CLASS:
                if (recipientIds.isEmpty()) {
                    // storage-service puts organizationId in the courseId field for LIVE_CLASS events
                    // Try enrollment lookup first (in case a courseId is provided)
                    recipientIds = getStudentsByCourseId(event.getCourseId());
                    // Fall back to org-wide lookup if enrollment lookup returns empty
                    if (recipientIds.isEmpty() && event.getCourseId() != null && !event.getCourseId().isBlank()) {
                        recipientIds = getStudentsByOrganizationId(event.getCourseId());
                    }
                }
                redirectUrl = "/student/live-classes";
                if (event.getReferenceId() != null) redirectUrl += "/" + event.getReferenceId();
                break;

            case ANNOUNCEMENT:
                if (recipientIds.isEmpty()) {
                    // courseId field holds the audienceId (organizationId or specific courseId)
                    // Per AnnouncementService: if targetAudience is null/"All Students", audienceId = organizationId
                    if (event.getCourseId() != null && !event.getCourseId().isBlank()) {
                        recipientIds = getStudentsByCourseId(event.getCourseId());
                        // Fallback: if no enrollments found, treat it as org-wide (All Students case)
                        if (recipientIds.isEmpty()) {
                            recipientIds = getStudentsByOrganizationId(event.getCourseId());
                        }
                    }
                }
                redirectUrl = "/student/community";
                break;

            case PINNED_MESSAGE:
                if (recipientIds.isEmpty()) {
                    // AnnouncementService.togglePin() sets courseId = audienceId
                    // audienceId is either a specific courseId or the organizationId (for all-students pins)
                    if (event.getCourseId() != null && !event.getCourseId().isBlank()) {
                        // Step 1: try enrollment-service (handles course-specific pins)
                        recipientIds = getStudentsByCourseId(event.getCourseId());
                        // Step 2: if empty, treat courseId as organizationId (org-wide pin)
                        if (recipientIds.isEmpty()) {
                            log.info("↩️ PINNED_MESSAGE enrollment lookup empty — treating courseId={} as orgId, falling back to user-service", event.getCourseId());
                            recipientIds = getStudentsByOrganizationId(event.getCourseId());
                        }
                    }
                }
                redirectUrl = "/student/community";
                break;

            case CERTIFICATE:
                // userId is already set above from event.getUserId()
                // No further lookup needed
                redirectUrl = "/student/certificates";
                break;
        }

        if (recipientIds.isEmpty()) {
            log.warn("⚠️ No recipients resolved for event type={}, courseId={}, userId={}. Skipping.",
                    notificationType, event.getCourseId(), event.getUserId());
            return;
        }

        log.info("👥 Resolved {} recipients for type={}", recipientIds.size(), notificationType);

        String finalRedirectUrl = (event.getRedirectUrl() != null && !event.getRedirectUrl().isBlank())
                ? event.getRedirectUrl()
                : redirectUrl;

        InAppNotificationRequestDTO requestDTO = InAppNotificationRequestDTO.builder()
                .userIds(recipientIds)
                .title(event.getTitle())
                .message(event.getMessage() != null ? event.getMessage() : event.getTitle())
                .type(notificationType)
                .referenceId(event.getReferenceId())
                .redirectUrl(finalRedirectUrl)
                .build();

        inAppNotificationService.createNotifications(requestDTO);
    }

    /**
     * Resolves all student IDs in an organization using user-service.
     * Used for org-wide events (e.g. LIVE_CLASS where courseId field = organizationId).
     * Uses endpoint: GET /api/users/organization/{organizationId}
     */
    private List<Long> getStudentsByOrganizationId(String organizationId) {
        if (organizationId == null || organizationId.isBlank()) {
            return List.of();
        }
        try {
            log.info("🔍 Fetching students for organizationId={} from user-service", organizationId);
            List<StudentDto> students = userClient.getUsersByOrganization(organizationId);
            if (students != null && !students.isEmpty()) {
                List<Long> ids = students.stream()
                        .filter(s -> s.getId() != null)
                        .map(StudentDto::getId)
                        .distinct()
                        .collect(Collectors.toList());
                log.info("✅ Resolved {} students for organizationId={}", ids.size(), organizationId);
                return ids;
            }
            log.warn("⚠️ No students found for organizationId={}", organizationId);
        } catch (Exception e) {
            log.error("❌ Failed to fetch students for organizationId={}: {}", organizationId, e.getMessage());
        }
        return List.of();
    }

    /**
     * Resolves enrolled student IDs for a course using enrollment-service.
     * Uses the actual endpoint: GET /api/enrollments/course/{courseId}
     */
    private List<Long> getStudentsByCourseId(String courseId) {
        if (courseId == null || courseId.isBlank()) {
            log.warn("⚠️ getStudentsByCourseId called with null/blank courseId");
            return List.of();
        }
        try {
            log.info("🔍 Fetching enrolled students for courseId={} from enrollment-service", courseId);
            List<EnrollmentDto> enrollments = enrollmentClient.getCourseEnrollments(courseId);
            if (enrollments != null && !enrollments.isEmpty()) {
                List<Long> ids = enrollments.stream()
                        .filter(e -> e.getUserId() != null)
                        .map(EnrollmentDto::getUserId)
                        .distinct()
                        .collect(Collectors.toList());
                log.info("✅ Resolved {} student IDs for courseId={}", ids.size(), courseId);
                return ids;
            }
            log.warn("⚠️ No enrollments found for courseId={}", courseId);
        } catch (Exception e) {
            log.error("❌ Failed to fetch enrollments for courseId={}: {}", courseId, e.getMessage());
        }
        return List.of();
    }
}
