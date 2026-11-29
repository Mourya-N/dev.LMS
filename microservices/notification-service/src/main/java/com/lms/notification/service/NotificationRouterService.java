package com.lms.notification.service;
import com.lms.notification.dto.AdminInviteRequestDTO;
import com.lms.notification.dto.NotificationRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
@Service
@Slf4j
public class NotificationRouterService {

    @Autowired
    private NotificationService notificationService;



    public void route(Object dto) {
        log.info("🚀 Routing notification request: {}", dto.getClass().getSimpleName());

        // ✅ ADMIN FLOW (separate DTO)
        if (dto instanceof AdminInviteRequestDTO adminDto) {
            notificationService.handleAdminInvite(adminDto);
            return;
        }

        // ✅ DEFAULT FLOW (existing system)
        if (dto instanceof NotificationRequestDTO requestDto) {

            switch (requestDto.getNotificationType()) {
                case ADMIN_LOGIN_INVITE -> notificationService.handleAdminInvite(requestDto);

                // 👤 AUTH EVENTS
                case STUDENT_REGISTERED -> notificationService.handleStudentRegistered(requestDto);
                case STUDENT_LOGIN -> notificationService.handleStudentLogin(requestDto);
                case ADMIN_LOGIN -> notificationService.handleAdminLogin(requestDto);
                case PASSWORD_RESET -> notificationService.handlePasswordReset(requestDto);

                // 📚 ACADEMIC
                case EXAM_SCHEDULED -> notificationService.handleExamScheduled(requestDto);
                case EXAM_RESULT_PUBLISHED -> notificationService.handleExamResult(requestDto);
                case ASSIGNMENT_CREATED -> notificationService.handleAssignmentCreated(requestDto);
                case ASSIGNMENT_DUE -> notificationService.handleAssignmentDue(requestDto);

                // 🏫 SCHOOL EVENTS
                case HOLIDAY_ANNOUNCED -> notificationService.handleHoliday(requestDto);
                case EVENT_NOTIFICATION -> notificationService.handleEvent(requestDto);
                case TIMETABLE_CHANGED -> notificationService.handleTimetable(requestDto);

                // 🚨 SYSTEM
                case SYSTEM_ALERT -> notificationService.handleSystemAlert(requestDto);
                case EMERGENCY_ALERT -> notificationService.handleEmergency(requestDto);
                case ORG_CREATED -> notificationService.handleOrgCreated(requestDto);
                case WELCOME_BATCH -> notificationService.handleWelcomeBatch(requestDto);
                case SUPER_ADMIN_PASSWORD_CHANGE -> notificationService.sendGeneric(requestDto);
                case JOB_CREATED -> notificationService.handleJobCreated(requestDto);

                default -> notificationService.sendGeneric(requestDto);
            }
        } else {
            throw new IllegalArgumentException("Unsupported DTO type: " + dto.getClass());
        }
    }

    public NotificationService getNotificationService() {
        return notificationService;
    }
}
