package com.lms.notification.service;

import lombok.extern.slf4j.Slf4j;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.concurrent.CompletableFuture;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.lms.notification.dto.AdminInviteRequestDTO;
import com.lms.notification.dto.BulkNotificationRequestDTO;
import com.lms.notification.dto.NotificationRequestDTO;
import com.lms.notification.dto.NotificationEvent;
import com.lms.notification.entity.FailedNotification;
import com.lms.notification.entity.Notification;
import com.lms.notification.entity.enums.*;
import com.lms.notification.repository.FailedNotificationRepository;
import com.lms.notification.repository.NotificationRepository;

@Service
@Slf4j
public class NotificationService {

    @Autowired
    private EmailService emailService;

    @Autowired
    private SmsService smsService;

    @Autowired
    private com.lms.notification.client.CertificateClient certificateClient;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private FailedNotificationRepository failedNotificationRepository;

    @Autowired
    private org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    @Value("${msg91.templates.exam-scheduled:}")
    private String templateExamScheduled;

    @Value("${msg91.templates.exam-result-published:}")
    private String templateExamResultPublished;

    @Value("${msg91.templates.holiday-announced:}")
    private String templateHolidayAnnounced;

    @Value("${msg91.templates.system-alert:}")
    private String templateSystemAlert;

    @Value("${msg91.templates.emergency-alert:}")
    private String templateEmergencyAlert;

    @Value("${msg91.templates.super-admin-password-change:}")
    private String templateSuperAdminPasswordChange;

    @Value("${domain.url:http://localhost:5173}")
    private String domainUrl;

    private String getDisplayDomain() {
        if (domainUrl == null)
            return "localhost:5173";
        return domainUrl.replace("https://", "").replace("http://", "");
    }

    // =========================
    // 🔥 MAIN SEND (POSTMAN BASED)
    // =========================
    public Notification sendNotification(NotificationRequestDTO dto) {
        log.info("📩 Received single notification request for user: {} (Type: {})", dto.getEmail(),
                dto.getNotificationType());

        String email = dto.getEmail(); // ✅ FROM REQUEST
        String phone = dto.getPhone(); // ✅ FROM REQUEST

        if (email == null || email.isEmpty()) {
            log.error("❌ Notification failed: Email is required");
            throw new RuntimeException("Email is required!");
        }

        System.out.println("Sending email to: " + email);

        Notification notification = new Notification();
        notification.setUserId(dto.getUserId());
        notification.setUserType(dto.getUserType());
        notification.setNotificationType(dto.getNotificationType());
        notification.setChannelType(dto.getChannelType());
        notification.setTitle(dto.getTitle());
        notification.setMessage(dto.getMessage());
        notification.setEmail(email);
        notification.setOrgName(dto.getOrgName());
        notification.setLogin_url(dto.getLogin_url());
        notification.setName(dto.getName());
        notification.setInstituteCode(dto.getInstituteCode());
        notification.setStatus(NotificationStatus.SENT);

        // =========================
        // EMAIL RETRY
        // =========================
        boolean emailSent = false;

        for (int i = 0; i < 3; i++) {

            String htmlBody = wrapInMasterTemplate(dto.getTitle(), dto.getMessage());

            emailSent = emailService.sendEmail(
                    email,
                    dto.getTitle(),
                    htmlBody);

            if (emailSent) {
                log.info("✅ Email sent successfully to {} on attempt {}", email, i + 1);
                notification.setSentAt(LocalDateTime.now());
                break;
            } else {
                log.warn("⚠️ Email attempt {} failed for {}", i + 1, email);
            }
            notification.setRetryCount(notification.getRetryCount() + 1);
            System.out.println("Email Retry: " + (i + 1));
        }

        // =========================
        // SMS (FAST2SMS)
        // =========================
        boolean smsSent = false;
        //
        // if (phone != null && !phone.isEmpty()) {
        //
        // if (dto.getNotificationType() == NotificationType.FEE_DUE ||
        // dto.getNotificationType() == NotificationType.FEE_PAID ||
        // dto.getNotificationType() == NotificationType.SALARY_CREDITED) {
        //
        // smsSent = smsService.sendSms(phone, dto.getMessage());
        // }
        // }

        // =========================
        // FINAL STATUS
        // =========================
        notification.setStatus(
                (emailSent || smsSent)
                        ? NotificationStatus.SENT
                        : NotificationStatus.FAILED);

        notification.setEmail(email);

        Notification saved = notificationRepository.save(notification);
        broadcastUpdate(saved);
        return saved;
    }

    // =========================
    // 🔥 BULK (POSTMAN TEST)
    // =========================
    public List<Notification> sendBulkNotification(BulkNotificationRequestDTO dto) {
        log.info("📦 Processing bulk notification request for {} recipients (Title: {})",
                dto.getEmails() != null ? dto.getEmails().size() : 0, dto.getTitle());

        List<CompletableFuture<Notification>> futures = new ArrayList<>();

        for (String email : dto.getEmails()) { // ✅ send list of emails

            CompletableFuture<Notification> future = CompletableFuture.supplyAsync(() -> {

                boolean sent = emailService.sendEmail(
                        email,
                        dto.getTitle(),
                        dto.getMessage());

                Notification notification = new Notification();
                notification.setEmail(email);
                notification.setTitle(dto.getTitle());
                notification.setMessage(dto.getMessage());
                notification.setInstituteCode(dto.getInstituteCode());
                notification.setStatus(sent ? NotificationStatus.SENT : NotificationStatus.FAILED);

                Notification saved = notificationRepository.save(notification);
                broadcastUpdate(saved);
                return saved;
            });

            futures.add(future);
        }

        CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();

        return futures.stream().map(CompletableFuture::join).toList();
    }

    // =========================
    // GET USER NOTIFICATIONS
    // =========================
    public List<Notification> getUserNotifications(Long userId, String userType) {
        return notificationRepository.findTop50ByUserIdAndUserTypeOrderByCreatedAtDesc(
                userId,
                UserType.valueOf(userType));
    }

    public void markAllAsRead(Long userId, String userType) {
        log.info("📖 Marking all notifications as read for user: {} ({})", userId, userType);
        notificationRepository.markAllAsRead(userId, UserType.valueOf(userType));
    }

    public void markAllAsReadByInstituteCode(String instituteCode) {
        log.info("📖 Marking all notifications as read for institute: {}", instituteCode);
        notificationRepository.markAllAsReadByInstituteCode(instituteCode);
    }

    public List<Notification> getInstituteNotifications(String instituteCode) {
        log.info("🏢 Fetching all notifications for institute: {}", instituteCode);
        return notificationRepository.findTop50ByInstituteCodeOrderByCreatedAtDesc(instituteCode);
    }

    // =========================
    // GET PENDING
    // =========================
    public List<Notification> getPendingNotifications() {
        return notificationRepository.findByStatusOrderByCreatedAtAsc(
                NotificationStatus.PENDING);
    }

    // Welcome email
    public void sendWelcomeEmail(String email, String name) {

        String subject = "🎉 Welcome " + name;
        String body = "Hello " + name + ", welcome to our system!";

        boolean sent = emailService.sendEmail(email, subject, body);

        Notification notification = new Notification();
        notification.setEmail(email);
        notification.setTitle(subject);
        notification.setMessage(body);
        notification.setStatus(sent ? NotificationStatus.SENT : NotificationStatus.FAILED);

        notificationRepository.save(notification);
    }

    // =========================
    // 🔥 COMMON SIMPLE SEND
    // =========================
    private void sendSimple(NotificationRequestDTO dto, String subject, String body) {
        String email = dto.getEmail();
        String phone = dto.getPhone();

        if ((email == null || email.isBlank()) && (phone == null || phone.isBlank())) {
            log.warn("⚠️ Notification skipped: No recipient (Email and Phone both null/blank)");
            return;
        }

        boolean emailSent = false;
        String emailFailure = null;

        if (email != null && !email.isBlank()) {
            try {
                log.debug("📤 Attempting to send simple email to: {}", email);
                String htmlBody = wrapInMasterTemplate(subject, body);
                emailSent = emailService.sendEmail(email, subject, htmlBody);
                if (!emailSent) {
                    emailFailure = "Email service returned false";
                    log.warn("❌ Email delivery failed for {}", email);
                } else {
                    log.info("✅ Email sent to {}", email);
                }
            } catch (Exception e) {
                emailFailure = e.getMessage();
                log.error("💥 Email delivery exception for {}: {}", email, e.getMessage());
            }
        }

        boolean smsSent = false;
        String smsFailure = null;
        String smsTemplateId = getSmsTemplateId(dto.getNotificationType());

        if (phone != null && !phone.isBlank() && smsTemplateId != null && !smsTemplateId.isEmpty()) {
            try {
                log.debug("📤 Attempting to send MSG91 Flow SMS to: {} using template: {}", phone, smsTemplateId);
                Map<String, String> variables = new HashMap<>();
                variables.put("name", dto.getName() != null ? dto.getName() : "User");
                variables.put("message", dto.getMessage() != null ? dto.getMessage() : body);

                smsSent = smsService.sendSms(phone, smsTemplateId, variables);
                if (!smsSent) {
                    smsFailure = "SMS service returned false";
                    log.warn("❌ SMS delivery failed for {}", phone);
                } else {
                    log.info("✅ SMS sent to {}", phone);
                }
            } catch (Exception e) {
                smsFailure = e.getMessage();
                log.error("💥 SMS delivery exception for {}: {}", phone, e.getMessage());
            }
        }

        boolean isSuccessful = emailSent || smsSent;
        StringBuilder failureReason = new StringBuilder();
        if (emailFailure != null) {
            failureReason.append("Email: ").append(emailFailure).append("; ");
        }
        if (smsFailure != null) {
            failureReason.append("SMS: ").append(smsFailure);
        }

        logSentNotification(dto, email != null ? email : phone, subject, body, isSuccessful,
                failureReason.toString().trim());
    }

    private String getSmsTemplateId(NotificationType type) {
        if (type == null)
            return null;
        return switch (type) {
            case EXAM_SCHEDULED -> templateExamScheduled;
            case EXAM_RESULT_PUBLISHED -> templateExamResultPublished;
            case HOLIDAY_ANNOUNCED -> templateHolidayAnnounced;
            case SYSTEM_ALERT -> templateSystemAlert;
            case EMERGENCY_ALERT -> templateEmergencyAlert;
            case SUPER_ADMIN_PASSWORD_CHANGE -> templateSuperAdminPasswordChange;
            default -> null;
        };
    }

    private String wrapInMasterTemplate(String subject, String body) {
        if (body == null)
            return "";

        // Convert plain text newlines to HTML breaks for basic bodies
        String processedBody = body.contains("<div") || body.contains("<p") ? body : body.replace("\n", "<br/>");

        // Return as is if it's already a full template
        if (processedBody.contains("<!DOCTYPE html>") || processedBody.contains("<html")) {
            return processedBody;
        }

        return """
                    <div style="font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 20px auto; border: 1px solid #f3e8ff; border-radius: 16px; overflow: hidden; background-color: #ffffff; box-shadow: 0 4px 20px rgba(157,92,255,0.08);">
                        <div style="background: linear-gradient(135deg, #9D5CFF 0%%, #7C3AED 100%%); padding: 35px 30px; text-align: center;">
                            <div style="font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; margin-bottom: 5px;">LMS Portal</div>
                            <div style="font-size: 12px; color: rgba(255,255,255,0.9); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">Learning Management System</div>
                        </div>
                        <div style="padding: 40px 35px; color: #1e293b; line-height: 1.8;">
                            <h3 style="color: #7C3AED; margin-top: 0; font-size: 22px; margin-bottom: 20px; border-bottom: 2px solid #f3e8ff; padding-bottom: 12px; font-weight: 700;">%s</h3>
                            <div style="font-size: 16px; color: #334155; line-height: 1.8;">
                                %s
                            </div>
                            <div style="margin-top: 30px; padding: 20px; background: #faf5ff; border-radius: 12px; font-size: 14px; color: #7C3AED; border-left: 4px solid #9D5CFF;">
                                💡 <b>Need assistance?</b> Our support team is here to help. Simply reply to this email or visit our LMS portal.
                            </div>
                        </div>
                        <div style="background-color: #fcfaff; padding: 25px; text-align: center; border-top: 1px solid #f3e8ff;">
                            <div style="margin-bottom: 15px;">
                                <span style="display: inline-block; width: 6px; height: 6px; background: #c084fc; border-radius: 50%%; margin: 0 4px;"></span>
                                <span style="display: inline-block; width: 6px; height: 6px; background: #9D5CFF; border-radius: 50%%; margin: 0 4px;"></span>
                                <span style="display: inline-block; width: 6px; height: 6px; background: #c084fc; border-radius: 50%%; margin: 0 4px;"></span>
                            </div>
                            <p style="margin: 0; font-size: 13px; color: #6b7280; font-weight: 500;">&copy; 2026 LMS Team. Empowering Education Excellence.</p>
                            <p style="margin: 8px 0 0 0; font-size: 11px; color: #a78bfa; text-transform: uppercase; letter-spacing: 1px;">Security &bull; Privacy &bull; Innovation</p>
                        </div>
                    </div>
                """
                .formatted(subject, processedBody);
    }

    private void logSentNotification(NotificationRequestDTO dto, String recipient, String subject, String body,
            boolean isSuccessful, String failureReason) {
        if (isSuccessful) {
            Notification notification = new Notification();
            notification.setUserId(dto.getUserId());
            notification.setUserType(dto.getUserType());
            notification.setNotificationType(dto.getNotificationType());
            notification.setEventType(dto.getEventType());
            notification.setChannelType(dto.getChannelType());
            notification.setName(dto.getName());
            notification.setLogin_url(dto.getLogin_url());
            notification.setEmail(recipient);
            notification.setOrgName(dto.getOrgName());
            notification.setTitle(subject);
            notification.setMessage(body);
            notification.setInstituteCode(dto.getInstituteCode());
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());
            Notification saved = notificationRepository.save(notification);
            broadcastUpdate(saved);
        } else {
            FailedNotification failed = new FailedNotification();
            failed.setUserId(dto.getUserId());
            failed.setUserType(dto.getUserType());
            failed.setNotificationType(dto.getNotificationType());
            failed.setEventType(dto.getEventType());
            failed.setChannelType(dto.getChannelType());
            failed.setTitle(subject);
            failed.setMessage(body);
            failed.setEmail(dto.getEmail());
            failed.setPhone(dto.getPhone());
            failed.setName(dto.getName());
            failed.setOrgName(dto.getOrgName());
            failed.setPassword(dto.getPassword());
            failed.setLogin_url(dto.getLogin_url());
            failed.setInstituteCode(dto.getInstituteCode());
            failed.setFailureReason(failureReason);
            failedNotificationRepository.save(failed);
            broadcastUpdate(failed);
        }
    }

    private void broadcastUpdate(Object data) {
        try {
            String instituteCode = null;
            Long userId = null;

            if (data instanceof Notification n) {
                instituteCode = n.getInstituteCode();
                userId = n.getUserId();
            } else if (data instanceof com.lms.notification.entity.FailedNotification fn) {
                instituteCode = fn.getInstituteCode();
                userId = fn.getUserId();
            }

            // 1. Admin Broadcast (Multi-Tenant Isolation)
            // Admins only listen to notifications for their own institute
            if (instituteCode != null) {
                String adminTopic = "/topic/notifications/admin/" + instituteCode;
                messagingTemplate.convertAndSend(adminTopic, data);
                log.debug("📡 Admin broadcast sent to tenant channel: {}", adminTopic);
            }

            // 2. Targeted broadcast for the specific user (Privacy)
            if (userId != null) {
                String userTopic = "/topic/notifications/user/" + userId;
                messagingTemplate.convertAndSend(userTopic, data);
                log.debug("📡 Targeted broadcast sent to user: {}", userTopic);
            }

        } catch (Exception e) {
            log.warn("⚠️ Failed to broadcast WebSocket update: {}", e.getMessage());
        }
    }

    // =========================
    // 🔥 HANDLERS
    // =========================

    public void handleStudentRegistered(NotificationRequestDTO dto) {
        log.info("🎓 Processing Student Registration notification for: {}", dto.getEmail());
        sendSimple(
                dto,
                "🎓 Welcome to " + (dto.getOrgName() != null ? dto.getOrgName() : "LMS Portal"),
                """
                        Dear %s,

                        We are pleased to inform you that your student account has been successfully created.

                         Your Login Credentials:
                         Username (Email): %s
                         Password: %s

                        LMS Portal:
                        🔗 %s

                        You can now log in to access your dashboard, view courses, track your academic progress, and submit assignments. For security purposes, please change your password upon your first login.

                        Best regards,
                        The LMS Team
                        """
                        .formatted(dto.getName(), dto.getEmail(),
                                dto.getPassword() != null ? dto.getPassword() : "Already set", getDisplayDomain()));
    }

    public void handleAdminInvite(AdminInviteRequestDTO req) {
        String email = req.getEmail();
        String Adminname = req.getName();
        String orgName = req.getOrgName();
        String loginUrl = req.getLogin_url();
        Long userId = req.getUserId();
        String subject = "Admin Invite - " + orgName;
        NotificationRequestDTO request = new NotificationRequestDTO();

        request.setEmail(email);
        request.setSubject(subject);
        request.setInstituteCode(req.getInstituteCode());
        request.setPassword(req.getPassword());

        String body = """
                Dear %s,

                You have been invited as an Administrator for the organization:
                %s

                 Your Login Credentials:
                 Username (Email): %s
                 Password: %s

                LMS Portal:
                🔗 %s

                For security purposes, please change your password immediately after your first login.

                Sincerely,
                The LMS Team
                """.formatted(
                Adminname != null ? Adminname : "Administrator",
                orgName != null ? orgName : "your organization",
                email,
                req.getPassword() != null ? req.getPassword() : "Already set",
                loginUrl != null ? loginUrl : "the login page");

        sendSimple(request, subject, body);// ✅ EMAIL SERVICE CALLED
    }

    public List<FailedNotification> getAllFailedNotifications() {
        return failedNotificationRepository.findAll();
    }

    public void handleStudentLogin(NotificationRequestDTO dto) {

        sendSimple(dto,
                "🔐 Student Login Alert",
                """
                        Hi %s,

                        ✅ A successful login was detected on your account.

                        If this was not you, please secure your account immediately.

                        Stay safe 🛡️
                        """.formatted(dto.getName()));
    }

    public void handleAdminLogin(NotificationRequestDTO dto) {
        sendSimple(dto,
                "🔐 Admin Login Alert",
                """
                        Hi %s,

                        Your administrator account was accessed successfully.

                        If this wasn't you, please secure your account immediately 🚨
                        """.formatted(dto.getName()));
    }

    public void handleExamScheduled(NotificationRequestDTO dto) {

        sendSimple(dto,
                "📝 Exam Scheduled",
                """
                        📢 New Exam Notification

                        %s

                        Prepare well and give your best 💪
                        Good luck 🍀
                        """.formatted(dto.getMessage()));
    }

    public void handleExamResult(NotificationRequestDTO dto) {
        log.info("🏆 Processing Exam Result notification for: {}", dto.getEmail());
        sendSimple(dto,
                "🏆 Exam Results Published",
                """
                        Hi %s,

                        📊 Your exam results have been published.

                        Please check the portal.

                        Best wishes for your performance 🌟
                        """.formatted(dto.getName()));
    }

    public void handleAssignmentCreated(NotificationRequestDTO dto) {
        // sendSimple(dto, "Assignment Created", dto.getMessage());
        sendSimple(dto,
                "📚 New Assignment Posted",
                """
                        A new assignment has been created.

                        %s

                        Complete it before deadline ⏳
                        """.formatted(dto.getMessage()));
    }

    public void handleAssignmentDue(NotificationRequestDTO dto) {
        // sendSimple(dto, "Assignment Due", "Submit soon");
        sendSimple(dto,
                "⏰ Assignment Deadline Reminder",
                """
                        Reminder:

                        Your assignment submission is due soon.

                        Submit on time ✅
                        Don't miss the deadline 🚀
                        """);
    }

    public void handleAttendanceLow(NotificationRequestDTO dto) {
        // sendSimple(dto, "Low Attendance", "Your attendance is low");
        sendSimple(dto,
                "⚠️ Attendance Alert",
                """
                        Your attendance is below required limit.

                        Please improve attendance to avoid issues.

                        📌 Attend classes regularly.
                        """);
    }

    public void handleHoliday(NotificationRequestDTO dto) {
        // sendSimple(dto, "Holiday", dto.getMessage());
        sendSimple(dto,
                "🎉 Holiday Announcement",
                """
                        📢 Notice

                        %s

                        Enjoy your holiday 🌴
                        """.formatted(dto.getMessage()));
    }

    public void handleEvent(NotificationRequestDTO dto) {
        // sendSimple(dto, "Event", dto.getMessage());
        sendSimple(dto,
                "🎊 Upcoming Event",
                """
                        Exciting Event Alert!

                        %s

                        Don't miss it 🎯
                        """.formatted(dto.getMessage()));
    }

    public void handleTimetable(NotificationRequestDTO dto) {
        // sendSimple(dto, "Timetable Updated", "Check portal");
        sendSimple(dto,
                "📅 Timetable Updated",
                """
                        Your timetable has been updated.

                        Please check latest schedule in portal.
                        """);
    }

    public void handleSystemAlert(NotificationRequestDTO dto) {
        // sendSimple(dto, "System Alert", dto.getMessage());
        sendSimple(dto,
                "🚨 System Alert",
                """
                        Important Notice:

                        %s

                        Please take necessary action.
                        """.formatted(dto.getMessage()));
    }

    public void handleEmergency(NotificationRequestDTO dto) {
        // sendSimple(dto, "Emergency", dto.getMessage());
        sendSimple(dto,
                "🆘 Emergency Notification",
                """
                        URGENT ALERT

                        %s

                        Please respond immediately.
                        Stay safe.
                        """.formatted(dto.getMessage()));

    }

    public void sendGeneric(NotificationRequestDTO dto) {
        // sendSimple(dto, dto.getTitle(), dto.getMessage());
        sendSimple(dto,
                "📩 " + dto.getTitle(),
                """
                        %s
                        """.formatted(dto.getMessage()));
    }

    public void handlePasswordReset(NotificationRequestDTO dto) {
        log.info("🔑 Processing Password Reset notification for: {}", dto.getEmail());
        String name = dto.getName() != null ? dto.getName() : "User";

        if (dto.getLogin_url() == null || dto.getLogin_url().isBlank()) {
            sendSimple(dto,
                    "Password Reset OTP",
                    """
                            Dear %s,

                            We received a request to reset the password for your LMS Portal account.

                            Your One-Time Password (OTP) is:
                            <div style="margin: 20px 0; padding: 15px; background: #f0f9ff; border-radius: 8px; font-size: 24px; font-weight: bold; color: #0284c7; text-align: center; letter-spacing: 5px; border: 1px dashed #38bdf8;">
                                %s
                            </div>

                            This OTP is valid for 10 minutes. If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.

                            Best regards,
                            The LMS Team
                            """
                            .formatted(name, dto.getMessage()));
            return;
        }

        sendSimple(dto,
                "Reset Your Password",
                """
                        Dear %s,

                        We received a request to reset the password for your LMS Portal account. Please click the button below to set a new password:

                        <div style="margin: 30px 0; text-align: center;">
                            <a href="%s" style="display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #0284c7 0%%, #0ea5e9 100%%); color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 8px; box-shadow: 0 4px 12px rgba(2,132,199,0.25);">Reset Password</a>
                        </div>

                        ⌛ This link is valid for 15 minutes for security reasons.

                        If you did not request a password reset, you can safely ignore this email. No changes will be made to your account.

                        Best regards,
                        The LMS Team
                        """
                        .formatted(name, dto.getLogin_url()));
    }

    public void retryAllFailed() {
        List<com.lms.notification.entity.FailedNotification> failedList = failedNotificationRepository.findAll();
        for (com.lms.notification.entity.FailedNotification failed : failedList) {
            retryFailedNotification(failed);
        }
    }

    public void retryFailedNotification(FailedNotification failed) {
        NotificationRequestDTO dto = new NotificationRequestDTO(
                failed.getEventType(),
                failed.getName(),
                failed.getUserId(),
                failed.getUserType(),
                failed.getEmail(),
                failed.getPhone(),
                failed.getNotificationType(),
                failed.getChannelType(),
                failed.getTitle(),
                failed.getMessage(),
                failed.getInstituteCode(), // ✅ NOW PRESERVED
                failed.getLogin_url(),
                failed.getOrgName(),
                failed.getPassword());

        // We re-trigger based on eventType
        boolean reTriggered = false;
        String eventType = failed.getEventType();

        if (eventType != null) {
            switch (eventType) {
                case "STUDENT_REGISTERED":
                    handleStudentRegistered(dto);
                    reTriggered = true;
                    break;
                case "ADMIN_LOGIN_INVITE":
                    handleAdminInvite(dto);
                    reTriggered = true;
                    break;
                case "ORG_CREATED":
                    handleOrgCreated(dto);
                    reTriggered = true;
                    break;
                default:
                    sendGeneric(dto);
                    reTriggered = true;
                    break;
            }
        } else {
            sendGeneric(dto);
            reTriggered = true;
        }

        if (reTriggered) {
            failedNotificationRepository.delete(failed);
        }
    }

    public void handleAdminInvite(NotificationRequestDTO dto) {
        String subject = "Admin Invite - " + (dto.getOrgName() != null ? dto.getOrgName() : "LMS Portal");
        String body = """
                Dear %s,

                You have been invited as an Administrator for the organization:
                %s

                 Your Login Credentials:
                 Username (Email): %s
                 Password: %s

                LMS Portal:
                🔗 %s

                For security purposes, please change your password immediately after your first login.

                Sincerely,
                The LMS Team
                """.formatted(
                dto.getName() != null ? dto.getName() : "Administrator",
                dto.getOrgName() != null ? dto.getOrgName() : "your organization",
                dto.getEmail(),
                dto.getPassword() != null ? dto.getPassword() : "Already set",
                dto.getLogin_url() != null ? dto.getLogin_url() : "the login page");
        sendSimple(dto, subject, body);
    }

    // =========================
    // 🎓 STUDENT SERVICE HANDLERS
    // =========================

    public void handleStudentAbsent(NotificationRequestDTO dto) {
        sendSimple(dto,
                "Attendance Alert: Student Absent",
                """
                        Dear Parent,

                        This is to inform you that your child, %s, was marked ABSENT from school today.

                        📅 Date: %s

                        If this absence was not planned, please contact the school office.

                        Regards,
                        %s
                        """.formatted(dto.getName(), java.time.LocalDate.now(),
                        dto.getOrgName() != null ? dto.getOrgName() : "The School"));
    }

    public void handleStudentStatusUpdated(NotificationRequestDTO dto) {
        sendSimple(dto,
                "Enrollment Status Update",
                """
                        Dear Parent,

                        The enrollment status for %s has been updated.

                        📝 Current Status: %s

                        If you have any questions regarding this change, please reach out to the administration.

                        Best Regards,
                        %s
                        """.formatted(dto.getName(), dto.getMessage(),
                        dto.getOrgName() != null ? dto.getOrgName() : "The School"));
    }

    public void handlePTMFeedback(NotificationRequestDTO dto) {
        sendSimple(dto,
                "PTM Feedback Summary",
                """
                        Dear Parent,

                        Thank you for attending the Parent-Teacher Meeting.

                        Here is the feedback recorded for %s:

                        --------------------------------------------------
                        %s
                        --------------------------------------------------

                        We value your cooperation in your child's academic journey.

                        Regards,
                        %s
                        """.formatted(dto.getName(), dto.getMessage(),
                        dto.getOrgName() != null ? dto.getOrgName() : "The School"));
    }

    public void handleWelcomeBatch(NotificationRequestDTO dto) {
        sendSimple(dto,
                "Welcome to " + (dto.getOrgName() != null ? dto.getOrgName() : "LMS Portal"),
                """
                        Dear %s,

                        We are pleased to inform you that your student account has been successfully created.

                        🔐 **Your Login Credentials:**
                        📧 **Username (Email):** %s
                        🔐 **Temporary Password:** %s

                        🌐 **LMS Portal:**
                        🔗 %s

                        You can now log in to access your dashboard, view courses, track your academic progress, and submit assignments. For security purposes, please change your password upon your first login.

                        Best regards,
                        The LMS Team
                        """
                        .formatted(dto.getName(), dto.getEmail(),
                                dto.getPassword() != null ? dto.getPassword() : "Already set", getDisplayDomain()));
    }



    public void handleOrgCreated(NotificationRequestDTO dto) {
        String subject = "Welcome to LMS Portal - Organization Created";
        String body = """
                Dear %s,

                Congratulations! Your organization %s has been successfully created on the LMS Portal.

                You can now log in to:
                ✅ Manage your institution settings
                ✅ Register student and staff profiles
                ✅ Configure academic schedules and courses

                We look forward to supporting your learning and teaching initiatives. 🚀

                Best regards,
                The LMS Team
                """.formatted(
                dto.getName() != null ? dto.getName() : "User",
                dto.getOrgName() != null ? dto.getOrgName() : "your organization");
        sendSimple(dto, subject, body);
    }

    // =========================
    // 🔔 IN-APP & DYNAMIC HANDLERS (PHASE 2)
    // =========================

    public List<Notification> getNotificationsForUser(String emailOrId, String userType, String orgId) {
        Long userId = null;
        try {
            userId = Long.valueOf(emailOrId);
        } catch (NumberFormatException e) {
            // it is an email
        }
        return notificationRepository.findTop50ForUser(emailOrId, userId != null ? userId : -1L,
                UserType.valueOf(userType), orgId);
    }

    public void markAllAsReadForUser(String emailOrId, String userType, String orgId) {
        Long userId = null;
        try {
            userId = Long.valueOf(emailOrId);
        } catch (NumberFormatException e) {
            // it is an email
        }
        notificationRepository.markAllAsReadForUser(emailOrId, userId != null ? userId : -1L,
                UserType.valueOf(userType), orgId);
    }

    public void clearAllNotificationsForUser(String emailOrId, String userType, String orgId) {
        Long userId = null;
        try {
            userId = Long.valueOf(emailOrId);
        } catch (NumberFormatException e) {
            // it is an email
        }
        notificationRepository.clearAllNotificationsForUser(emailOrId, userId != null ? userId : -1L,
                UserType.valueOf(userType), orgId);
    }

    public void markNotificationAsRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }

    public void handleWelcomeEmail(NotificationEvent event) {
        log.info("📧 Sending welcome email to: {}", event.getRecipientEmail());

        String email = event.getRecipientEmail() != null ? event.getRecipientEmail() : event.getEmail();
        String name = event.getRecipientName() != null ? event.getRecipientName() : event.getName();
        String orgName = event.getOrganizationName() != null ? event.getOrganizationName() : event.getOrgName();
        String password = event.getPlainPassword() != null ? event.getPlainPassword() : event.getPassword();

        String subject = event.getSubject() != null ? event.getSubject()
                : "Welcome to " + (orgName != null ? orgName : "LMS");
        String body = event.getMessage();

        if (body == null || body.isEmpty()) {
            body = "Hello " + (name != null ? name : "User") + ",\n\n" +
                    "You have been added to " + (orgName != null ? orgName : "our organization") + ".\n\n" +
                    "Your login credentials are:\n" +
                    "Email: " + email + "\n" +
                    (password != null ? "Password: " + password : "") + "\n\n" +
                    "Best regards,\nLMS Team";
        }

        NotificationRequestDTO dto = new NotificationRequestDTO();
        dto.setEmail(email);
        dto.setName(name);
        dto.setOrgName(orgName);
        dto.setPassword(password);
        dto.setNotificationType(NotificationType.STUDENT_REGISTERED);

        String htmlBody = wrapInMasterTemplate(subject, body);
        boolean sent = emailService.sendEmail(email, subject, htmlBody);

        Notification n = new Notification();
        n.setEmail(email);
        n.setName(name);
        n.setTitle(subject);
        n.setMessage(body);
        n.setUserType(UserType.STUDENT);
        n.setNotificationType(NotificationType.STUDENT_REGISTERED);
        n.setChannelType(ChannelType.EMAIL);
        n.setStatus(sent ? NotificationStatus.SENT : NotificationStatus.FAILED);
        n.setSentAt(LocalDateTime.now());
        notificationRepository.save(n);
    }

    public void handlePasswordResetRequest(NotificationEvent event) {
        log.info("📧 Sending password reset email to: {}", event.getRecipientEmail());

        String email = event.getRecipientEmail() != null ? event.getRecipientEmail() : event.getEmail();
        String name = event.getRecipientName() != null ? event.getRecipientName() : event.getName();
        String link = event.getLink() != null ? event.getLink() : event.getMessage();

        String subject = event.getSubject() != null ? event.getSubject() : "Reset Your Password";
        String body = event.getMessage();

        if (body == null || body.isEmpty()) {
            body = "Hello " + (name != null ? name : "User") + ",\n\n" +
                    "We received a request to reset your password. Please click the link below to reset your password. This link is valid for 15 minutes:\n\n"
                    +
                    link + "\n\nIf you did not request this, please ignore this email.";
        } else if (body.contains("OTP") || subject.toLowerCase().contains("otp")) {
            String otpCode = "";
            java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\\b\\d{6}\\b");
            java.util.regex.Matcher matcher = pattern.matcher(body);
            if (matcher.find()) {
                otpCode = matcher.group();
            }
            if (!otpCode.isEmpty()) {
                body = "Hello " + (name != null ? name : "User") + ",<br/><br/>" +
                        "We received a request to reset your password. Please use the following One-Time Password (OTP) to complete your verification. This OTP is valid for 5 minutes:<br/>" +
                        "<div style=\"background-color: #f8fafc; padding: 25px; border-radius: 12px; text-align: center; border: 1px dashed #cbd5e1; margin: 20px 0;\">" +
                        "    <div style=\"font-size: 14px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;\">Your Verification Code</div>" +
                        "    <div style=\"font-size: 36px; font-weight: 800; color: #0284c7; letter-spacing: 4px; font-family: 'Courier New', Courier, monospace;\">" + otpCode + "</div>" +
                        "    <div style=\"font-size: 13px; color: #94a3b8; margin-top: 8px;\">Valid for 5 minutes • Keep it secure</div>" +
                        "</div>" +
                        "If you did not request this, please ignore this email.";
            }
        }

        NotificationRequestDTO dto = new NotificationRequestDTO();
        dto.setEmail(email);
        dto.setName(name);
        dto.setLogin_url(link);
        dto.setNotificationType(NotificationType.PASSWORD_RESET);

        String htmlBody = wrapInMasterTemplate(subject, body);
        boolean sent = emailService.sendEmail(email, subject, htmlBody);

        Notification n = new Notification();
        n.setEmail(email);
        n.setName(name);
        n.setTitle(subject);
        n.setMessage(body);
        n.setLogin_url(link);
        n.setUserType(UserType.STUDENT);
        n.setNotificationType(NotificationType.PASSWORD_RESET);
        n.setChannelType(ChannelType.EMAIL);
        n.setStatus(sent ? NotificationStatus.SENT : NotificationStatus.FAILED);
        n.setSentAt(LocalDateTime.now());
        notificationRepository.save(n);
    }

    public void processInAppNotification(NotificationEvent event) {
        log.info("🔔 Processing in-app notification: {}", event.getTitle());

        Notification n = new Notification();
        if (event.getUserId() != null) {
            n.setUserId(event.getUserId());
        } else if (event.getRecipientId() != null) {
            try {
                n.setUserId(Long.valueOf(event.getRecipientId()));
            } catch (NumberFormatException e) {
                // ignore
            }
        }

        if (event.getUserType() != null) {
            n.setUserType(event.getUserType());
        } else {
            n.setUserType(UserType.STUDENT);
        }

        String eventTypeStr = event.getEventType() != null ? event.getEventType() : event.getType();
        if (eventTypeStr != null) {
            try {
                n.setNotificationType(NotificationType.valueOf(eventTypeStr));
            } catch (Exception e) {
                n.setNotificationType(NotificationType.BULK_NOTIFICATION);
            }
        } else {
            n.setNotificationType(NotificationType.BULK_NOTIFICATION);
        }

        n.setChannelType(ChannelType.IN_APP);
        n.setTitle(event.getSubject() != null ? event.getSubject()
                : (event.getTitle() != null ? event.getTitle() : "Notification"));
        n.setMessage(event.getMessage());
        n.setEmail(event.getRecipientEmail() != null ? event.getRecipientEmail() : event.getEmail());
        n.setInstituteCode(event.getInstituteCode() != null ? event.getInstituteCode() : event.getOrganizationId());
        n.setStatus(NotificationStatus.SENT);
        n.setSentAt(LocalDateTime.now());

        if (event.getLink() != null) {
            n.setLogin_url(event.getLink());
        }

        Notification saved = notificationRepository.save(n);
        broadcastUpdate(saved);
    }

    public void handleCoursePurchased(NotificationRequestDTO dto) {
        log.info("📧 Processing Course Purchased notification for student: {}", dto.getEmail());

        String courseName = dto.getCourseName() != null ? dto.getCourseName() : "Course";
        String studentName = dto.getName() != null ? dto.getName() : "Student";
        String dateStr = dto.getPaymentDate() != null ? dto.getPaymentDate() : java.time.LocalDate.now().toString();
        String orderId = dto.getOrderId() != null ? dto.getOrderId() : "N/A";
        String paymentId = dto.getPaymentId() != null ? dto.getPaymentId() : "N/A";
        String method = dto.getPaymentMethod() != null ? dto.getPaymentMethod() : "N/A";
        String priceStr = dto.getAmount() != null ? String.format("$%.2f", dto.getAmount()) : "FREE";

        String subject = "💳 Payment Invoice & Course Enrollment Details - " + courseName;

        String body = """
                <div style="font-family: 'Inter', sans-serif; background-color: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <p>Dear <strong>%s</strong>,</p>
                    <p>Congratulations! Your enrollment is now active. You have successfully enrolled in the following course:</p>
                    
                    <div style="background: linear-gradient(135deg, #0f172a 0%%, #1e293b 100%%); color: #ffffff; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                        <div style="font-size: 13px; color: #94a3b8; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Enrolled Course</div>
                        <div style="font-size: 20px; font-weight: 700; margin-top: 5px;">%s</div>
                        <div style="font-size: 13px; color: #38bdf8; margin-top: 10px; font-weight: 500;">Status: Enrolled & Active ✅</div>
                    </div>
                    
                    <h4 style="color: #0f172a; margin-top: 25px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">Payment Invoice & Details</h4>
                    <table style="width: 100%%; border-collapse: collapse; margin-top: 10px; font-size: 14px;">
                        <tr>
                            <td style="padding: 8px 0; color: #64748b;">Invoice Date</td>
                            <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #0f172a;">%s</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #64748b;">Order ID</td>
                            <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #0f172a;">%s</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #64748b;">Payment ID</td>
                            <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #0f172a;">%s</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #64748b;">Payment Method</td>
                            <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #0f172a;">%s</td>
                        </tr>
                        <tr style="border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
                            <td style="padding: 12px 0; color: #0f172a; font-weight: 700; font-size: 16px;">Total Paid</td>
                            <td style="padding: 12px 0; text-align: right; font-weight: 700; font-size: 16px; color: #0284c7;">%s</td>
                        </tr>
                    </table>
                    
                    <p style="margin-top: 25px; font-size: 14px; color: #64748b;">
                        You can now view this course and start learning on your student dashboard.
                    </p>
                </div>
                """.formatted(studentName, courseName, dateStr, orderId, paymentId, method, priceStr);

        sendSimple(dto, subject, body);
    }

    public void handleCertificateIssued(NotificationRequestDTO dto) {
        log.info("📧 Processing Certificate Issued notification for student: {}", dto.getEmail());

        String courseName = dto.getCourseName() != null ? dto.getCourseName() : "Course";
        String studentName = dto.getName() != null ? dto.getName() : "Student";
        String certificateId = dto.getCertificateId();

        if (certificateId == null || certificateId.isBlank()) {
            log.error("❌ Cannot send certificate email: certificateId is null or empty");
            return;
        }

        byte[] pdfBytes = null;
        try {
            log.info("📥 Downloading certificate PDF bytes for certificateId: {}", certificateId);
            pdfBytes = certificateClient.downloadCertificate(certificateId);
        } catch (Exception e) {
            log.error("💥 Failed to download certificate PDF from certificate-service: {}", e.getMessage(), e);
        }

        String subject = "🎓 Course Completion Certificate Issued - " + courseName;

        String body = """
                <div style="font-family: 'Inter', sans-serif; background-color: #ffffff; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <span style="font-size: 40px;">🎓</span>
                    </div>
                    <p style="font-size: 16px; color: #0f172a; line-height: 1.6;">Dear <strong>%s</strong>,</p>
                    <p style="font-size: 15px; color: #334155; line-height: 1.6;">
                        Congratulations! You have successfully completed all the requirements for the course:
                    </p>
                    
                    <div style="background: linear-gradient(135deg, #0284c7 0%%, #0369a1 100%%); color: #ffffff; padding: 25px; border-radius: 10px; margin: 20px 0; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                        <div style="font-size: 12px; color: #bae6fd; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Completed Course</div>
                        <div style="font-size: 22px; font-weight: 700; margin-top: 5px;">%s</div>
                        <div style="font-size: 13px; color: #ffffff; margin-top: 12px; font-weight: 500; background: rgba(255,255,255,0.2); display: inline-block; padding: 4px 12px; border-radius: 20px;">Certificate Issued 🎖️</div>
                    </div>
                    
                    <p style="font-size: 15px; color: #334155; line-height: 1.6;">
                        Your official **Course Completion Certificate** has been generated and issued by the administration.
                    </p>
                    
                    <p style="font-size: 15px; color: #334155; line-height: 1.6; margin-top: 15px;">
                        We have attached your certificate PDF file to this email for your convenience. You can also view and download it anytime from your student profile on the dashboard.
                    </p>
                    
                    <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 13px; color: #64748b; text-align: center;">
                        Thank you for learning with us, and we wish you the best in your future endeavors!
                    </div>
                </div>
                """.formatted(studentName, courseName);

        String attachmentFilename = studentName.replaceAll("[^a-zA-Z0-9]", "_") + "_" + courseName.replaceAll("[^a-zA-Z0-9]", "_") + ".pdf";

        log.info("📧 Sending certificate email with PDF attachment to: {}", dto.getEmail());
        boolean mailSent = emailService.sendEmailWithAttachment(dto.getEmail(), subject, body, attachmentFilename, pdfBytes);

        // Keep local log / save state inside database
        try {
            Notification n = new Notification();
            n.setUserId(dto.getUserId());
            n.setUserType(dto.getUserType());
            n.setNotificationType(dto.getNotificationType());
            n.setChannelType(dto.getChannelType());
            n.setTitle(subject);
            n.setMessage("Certificate issued for course: " + courseName);
            n.setEmail(dto.getEmail());
            n.setName(studentName);
            n.setInstituteCode(dto.getInstituteCode());
            n.setStatus(mailSent ? NotificationStatus.SENT : NotificationStatus.FAILED);

            Notification saved = notificationRepository.save(n);
            broadcastUpdate(saved);
        } catch (Exception e) {
            log.error("Failed to save certificate notification record: {}", e.getMessage());
        }
     }

    public void handleJobCreated(NotificationRequestDTO dto) {
        log.info("📧 Generating Job Notification Email for student: {}", dto.getEmail());
        
        String subject = "New Opening: New Job Opportunity at " + (dto.getCompanyName() != null ? dto.getCompanyName() : "LMS Partner");
        
        // Build JD highlights HTML
        StringBuilder jdPointsHtml = new StringBuilder();
        if (dto.getJdPoints() != null && !dto.getJdPoints().isEmpty()) {
            jdPointsHtml.append("<ul style='padding-left: 20px; margin: 10px 0; color: #475569;'>");
            for (String point : dto.getJdPoints()) {
                jdPointsHtml.append("<li style='margin-bottom: 6px;'>").append(point).append("</li>");
            }
            jdPointsHtml.append("</ul>");
        } else {
            jdPointsHtml.append("<p style='color: #64748b; font-style: italic;'>Refer to the job details page for description highlights.</p>");
        }

        String applyUrl = dto.getLogin_url() != null ? dto.getLogin_url() : "http://localhost:5173/student/my-labs";
        if (dto.getJobId() != null) {
            applyUrl = (dto.getLogin_url() != null ? dto.getLogin_url() : "http://localhost:5173") + "/jobs/" + dto.getJobId();
        }

        String htmlBody = String.format("""
            <div style="font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 20px auto; border: 1px solid #f3e8ff; border-radius: 16px; overflow: hidden; background-color: #ffffff; box-shadow: 0 4px 20px rgba(157, 92, 255, 0.08);">
                <div style="background: linear-gradient(135deg, #9D5CFF 0%%, #6D28D9 100%%); padding: 35px 30px; text-align: center;">
                    <div style="font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; margin-bottom: 5px;">SkyllX Jobs</div>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.9); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">LMS Recruitment Portal</div>
                </div>
                <div style="padding: 40px 35px; color: #1e293b; line-height: 1.8;">
                    <h3 style="color: #6D28D9; margin-top: 0; font-size: 22px; margin-bottom: 10px; font-weight: 700;">Exciting Career Opportunity!</h3>
                    <p style="font-size: 15px; color: #475569; margin-bottom: 25px;">Hello %s, we found a new job opportunity matching our student profile database. Check out the details below:</p>
                    
                    <!-- Job Specs Card -->
                    <div style="background-color: #faf5ff; border: 1px solid #f3e8ff; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                        <table style="width: 100%%; border-collapse: collapse; font-size: 14px;">
                            <tr>
                                <td style="padding: 6px 0; color: #6b7280; font-weight: 600; width: 120px;">Company</td>
                                <td style="padding: 6px 0; color: #1f2937; font-weight: 700;">%s</td>
                            </tr>
                            <tr>
                                <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Role / Title</td>
                                <td style="padding: 6px 0; color: #1f2937; font-weight: 700;">%s</td>
                            </tr>
                            <tr>
                                <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Compensation</td>
                                <td style="padding: 6px 0; color: #1f2937; font-weight: 700; color: #7c3aed;">%s</td>
                            </tr>
                            <tr>
                                <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Location</td>
                                <td style="padding: 6px 0; color: #1f2937; font-weight: 700;">%s</td>
                            </tr>
                            <tr>
                                <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Required Skills</td>
                                <td style="padding: 6px 0; color: #7c3aed; font-weight: 600;">%s</td>
                            </tr>
                        </table>
                    </div>

                    <!-- Job Highlights -->
                    <div style="margin-bottom: 30px;">
                        <h4 style="color: #6D28D9; font-size: 16px; margin-bottom: 8px; font-weight: 700;">Key Highlights & Description:</h4>
                        %s
                    </div>

                    <!-- Call To Action Button -->
                    <div style="text-align: center; margin: 35px 0;">
                        <a href="%s" style="background: linear-gradient(135deg, #9D5CFF 0%%, #7C3AED 100%%); color: #ffffff; text-decoration: none; padding: 14px 35px; border-radius: 12px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 15px rgba(157, 92, 255, 0.3); transition: all 0.2s;">
                            Apply for this Job
                        </a>
                    </div>

                    <div style="margin-top: 30px; padding: 18px; background: #faf5ff; border-radius: 12px; font-size: 13px; color: #7c3aed; border-left: 4px solid #9D5CFF;">
                        💡 <b>Pro Tip:</b> Keep your resume and coding labs profile updated to stand out to recruiters!
                    </div>
                </div>
                <div style="background-color: #fcfaff; padding: 25px; text-align: center; border-top: 1px solid #f3e8ff;">
                    <div style="margin-bottom: 15px;">
                        <span style="display: inline-block; width: 6px; height: 6px; background: #c084fc; border-radius: 50%%; margin: 0 4px;"></span>
                        <span style="display: inline-block; width: 6px; height: 6px; background: #9D5CFF; border-radius: 50%%; margin: 0 4px;"></span>
                        <span style="display: inline-block; width: 6px; height: 6px; background: #c084fc; border-radius: 50%%; margin: 0 4px;"></span>
                    </div>
                    <p style="margin: 0; font-size: 13px; color: #6b7280; font-weight: 500;">&copy; 2026 SkyllX LMS. Empowering Careers.</p>
                    <p style="margin: 8px 0 0 0; font-size: 11px; color: #a78bfa; text-transform: uppercase; letter-spacing: 1px;">Security &bull; Privacy &bull; Placement</p>
                </div>
            </div>
        """, 
        dto.getName() != null ? dto.getName() : "Student",
        dto.getCompanyName() != null ? dto.getCompanyName() : "N/A",
        dto.getRole() != null ? dto.getRole() : "N/A",
        dto.getCtc() != null ? dto.getCtc() : "N/A",
        dto.getLocation() != null ? dto.getLocation() : "N/A",
        dto.getSkillsRequired() != null ? dto.getSkillsRequired() : "N/A",
        jdPointsHtml.toString(),
        applyUrl
        );

        String shortMessage = "New Job Opportunity: " + (dto.getRole() != null ? dto.getRole() : "Role") + 
                              " at " + (dto.getCompanyName() != null ? dto.getCompanyName() : "LMS Partner") + 
                              ". CTC: " + (dto.getCtc() != null ? dto.getCtc() : "N/A") + 
                              ", Location: " + (dto.getLocation() != null ? dto.getLocation() : "N/A");
        boolean sent = emailService.sendEmail(dto.getEmail(), subject, htmlBody);
        logSentNotification(dto, dto.getEmail(), subject, shortMessage, sent, sent ? null : "Email sending returned false");
    }
}
