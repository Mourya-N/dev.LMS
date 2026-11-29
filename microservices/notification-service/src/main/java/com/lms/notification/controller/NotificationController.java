package com.lms.notification.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.Map;
import java.util.HashMap;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.lms.notification.constants.NotificationEventConsumer;
import com.lms.notification.dto.AdminInviteRequestDTO;
import com.lms.notification.dto.BulkNotificationRequestDTO;
import com.lms.notification.dto.NotificationEvent;
import com.lms.notification.dto.NotificationRequestDTO;
import com.lms.notification.entity.Notification;
import com.lms.notification.service.EmailService;
import com.lms.notification.service.NotificationRouterService;
import com.lms.notification.service.NotificationService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping({"/api/notification", "/notifications"})
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private NotificationRouterService routerService;

    @Autowired
    private NotificationEventConsumer consumer;

    @Autowired
    private EmailService emailService;

    @Autowired
    private com.lms.notification.service.SmsService smsService;

    // =========================
    // 🚀 ROUTER BASED ENTRY (MAIN API)
    // =========================
    @PostMapping("/route")
    public ResponseEntity<String> routeNotification(
            @RequestBody NotificationRequestDTO dto,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received request to route notification for institute: {}", instituteCode);
        dto.setInstituteCode(instituteCode);
        routerService.route(dto);
        return ResponseEntity.ok("Notification routed successfully");
    }

    @PostMapping("/adminroute")
    public ResponseEntity<String> routeNotification(
            @RequestBody AdminInviteRequestDTO dto,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received request to route admin notification for institute: {}", instituteCode);
        dto.setInstituteCode(instituteCode);
        routerService.route(dto);

        return ResponseEntity.ok("Notification routed successfully");
    }

    @PostMapping("/admin-invite")
    public ResponseEntity<String> sendAdminInvite(
            @RequestBody AdminInviteRequestDTO request,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received admin invite request for institute: {}", instituteCode);
        request.setInstituteCode(instituteCode);
        notificationService.handleAdminInvite(request);
        return ResponseEntity.ok("Notification sent");
    }

    // =========================
    // 🔥 `DIRECT SEND (WITHOUT ROUTER)
    // =========================
    @PostMapping("/send")
    public ResponseEntity<String> send(
            @RequestBody NotificationRequestDTO dto,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received request to send direct notification for institute: {}", instituteCode);
        dto.setInstituteCode(instituteCode);
        notificationService.sendNotification(dto);

        return ResponseEntity.ok("Notification sent");
    }

    @PostMapping("/send-otp")
    public ResponseEntity<Void> sendOtp(@RequestBody com.lms.notification.dto.NotificationRequest request) {
        log.info("Received OTP request to: {}", request.getTo());
        smsService.sendVonageSms(request.getTo(), request.getMessage());
        return ResponseEntity.ok().build();
    }

    // =========================
    // 📧 DIRECT EMAIL TEST (IMPORTANT FOR YOU)
    // =========================
    @PostMapping("/email/test")
    public ResponseEntity<String> sendEmail(
            @RequestParam String to,
            @RequestParam String subject,
            @RequestParam String body,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received direct email test request for: {}, institute: {}", to, instituteCode);
        boolean result = emailService.sendEmail(to, subject, body);

        if (result) {
            log.info("Email sent successfully to: {}", to);
            return ResponseEntity.ok("Email sent successfully ✅");
        } else {
            log.error("Failed to send email to: {}", to);
            return ResponseEntity.internalServerError().body("Email failed ❌");
        }
    }

    // =========================
    // 👤 GET USER NOTIFICATIONS
    // =========================
    @GetMapping("/user")
    public List<Notification> getUserNotifications(
            @RequestParam(required = false) String userId,
            @RequestParam String userType,
            @RequestHeader(value = "X-Institute-Code", required = false) String instituteCode
    ) {
        log.info("GET /user called - userId: {}, userType: {}, instituteCode: {}", userId, userType, instituteCode);
        try {
            if ("ADMIN".equals(userType)) {
                if (instituteCode == null || instituteCode.isEmpty()) {
                    log.warn("Admin notifications requested but instituteCode is missing");
                    return List.of();
                }
                return notificationService.getInstituteNotifications(instituteCode);
            }
            
            if (userId == null || userId.isEmpty()) {
                log.warn("User notifications requested but userId is missing");
                return List.of();
            }

            return notificationService.getUserNotifications(Long.valueOf(userId), userType);
        } catch (Exception e) {
            log.error("Error fetching notifications for userId: {}, userType: {}: {}", userId, userType, e.getMessage());
            return List.of();
        }
    }

    // =========================
    // ⏳ PENDING NOTIFICATIONS
    // =========================
    @GetMapping("/pending")
    public List<Notification> getPendingNotifications(
            @RequestHeader("X-Institute-Code") String instituteCode
    ) {
        log.info("Fetching pending notifications for institute: {}", instituteCode);
        return notificationService.getPendingNotifications();
    }

    // =========================
    // 📦 BULK NOTIFICATION
    // =========================
    @PostMapping("/bulk")
    public List<Notification> sendBulk(
            @RequestBody BulkNotificationRequestDTO dto,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received request for bulk notification in institute: {}", instituteCode);
        dto.setInstituteCode(instituteCode);
        return notificationService.sendBulkNotification(dto);
    }

    // =========================
    // 🧪 KAFKA TEST (MANUAL)
    // =========================
    @PostMapping("/test")
    public String test(
            @RequestBody NotificationEvent event,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Received manual Kafka test event for institute: {}", instituteCode);
        event.setInstituteCode(instituteCode);
        consumer.consume(event);
        return "Notification triggered successfully";
    }

    @GetMapping("/failed")
    public List<com.lms.notification.entity.FailedNotification> getFailedNotifications() {
        log.info("Fetching all failed notifications");
        return notificationService.getAllFailedNotifications();
    }

    @GetMapping("/failed/retry-all")
    public ResponseEntity<String> retryAll() {
        log.info("Initiating retry for all failed notifications");
        notificationService.retryAllFailed();
        return ResponseEntity.ok("Retry process started for all failed notifications");
    }

    @PostMapping("/mark-all-read")
    public ResponseEntity<String> markAllRead(
            @RequestParam(required = false) String userId,
            @RequestParam String userType,
            @RequestHeader("X-Institute-Code") String instituteCode) {
        log.info("Marking all notifications as read for userId: {}, userType: {}, institute: {}", userId, userType, instituteCode);
        
        if ("ADMIN".equals(userType)) {
            if (instituteCode != null && !instituteCode.isEmpty()) {
                notificationService.markAllAsReadByInstituteCode(instituteCode);
            } else {
                log.warn("Admin mark-all-read requested but instituteCode is missing");
            }
        } else if (userId != null && !userId.isEmpty()) {
            try {
                notificationService.markAllAsRead(Long.valueOf(userId), userType);
            } catch (NumberFormatException e) {
                log.error("Invalid userId format: {}", userId);
            }
        }
        return ResponseEntity.ok("All notifications marked as read");
    }

    @GetMapping("/ping")
    public String ping() {
        log.info("Notification Service is UP 🚀");
        return "Notification Service is UP 🚀";
    }

    // =========================
    // 🔔 STUDENT IN-APP NOTIFICATIONS (PHASE 2)
    // =========================

    @GetMapping("/in-app")
    public ResponseEntity<List<Notification>> getInAppNotifications(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        log.info("GET /in-app called. X-User-Id: {}", userIdHeader);

        UserDetails details = parseUserDetails(authHeader);
        String emailOrId = userIdHeader;
        String userType = "STUDENT";
        String orgId = null;

        if (details != null) {
            emailOrId = details.getEmail() != null ? details.getEmail() : userIdHeader;
            userType = details.getUserType();
            orgId = details.getOrganizationId();
        }

        if (emailOrId == null || emailOrId.isBlank()) {
            return ResponseEntity.ok(List.of());
        }

        List<Notification> list = notificationService.getNotificationsForUser(emailOrId, userType, orgId);
        return ResponseEntity.ok(list);
    }

    @PutMapping("/in-app/{id}/read")
    public ResponseEntity<Void> markNotificationAsRead(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        log.info("PUT /in-app/{}/read called for user: {}", id, userIdHeader);
        notificationService.markNotificationAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/in-app/read-all")
    public ResponseEntity<Void> markAllNotificationsAsRead(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        log.info("PUT /in-app/read-all called. X-User-Id: {}", userIdHeader);

        UserDetails details = parseUserDetails(authHeader);
        String emailOrId = userIdHeader;
        String userType = "STUDENT";
        String orgId = null;

        if (details != null) {
            emailOrId = details.getEmail() != null ? details.getEmail() : userIdHeader;
            userType = details.getUserType();
            orgId = details.getOrganizationId();
        }

        if (emailOrId != null && !emailOrId.isBlank()) {
            notificationService.markAllAsReadForUser(emailOrId, userType, orgId);
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/in-app/{id}")
    public ResponseEntity<Void> deleteNotification(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        log.info("DELETE /in-app/{} called for user: {}", id, userIdHeader);
        notificationService.deleteNotification(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/in-app")
    public ResponseEntity<Void> clearAllNotifications(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        log.info("DELETE /in-app called. X-User-Id: {}", userIdHeader);

        UserDetails details = parseUserDetails(authHeader);
        String emailOrId = userIdHeader;
        String userType = "STUDENT";
        String orgId = null;

        if (details != null) {
            emailOrId = details.getEmail() != null ? details.getEmail() : userIdHeader;
            userType = details.getUserType();
            orgId = details.getOrganizationId();
        }

        if (emailOrId != null && !emailOrId.isBlank()) {
            notificationService.clearAllNotificationsForUser(emailOrId, userType, orgId);
        }
        return ResponseEntity.ok().build();
    }

    // =========================
    // 🔑 JWT DECODER UTILS
    // =========================

    private UserDetails parseUserDetails(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) {
            return null;
        }
        Map<String, Object> claims = parseJwtPayload(authHeader);
        if (claims == null || claims.isEmpty()) {
            return null;
        }

        String email = (String) claims.get("sub");

        Object idObj = claims.get("userId");
        if (idObj == null) {
            idObj = claims.get("id");
        }
        Long id = null;
        if (idObj != null) {
            try {
                id = Long.valueOf(idObj.toString());
            } catch (NumberFormatException e) {
                // ignore
            }
        }

        String orgId = null;
        Object orgIdObj = claims.get("organizationId");
        if (orgIdObj != null) {
            orgId = orgIdObj.toString();
        }

        String role = (String) claims.get("role");

        // Map role to UserType
        String userType = "STUDENT";
        if ("ADMIN".equals(role)) {
            userType = "ADMIN";
        } else if ("STAFF".equals(role)) {
            userType = "STAFF";
        }

        return new UserDetails(id, email, orgId, userType);
    }

    private static Map<String, Object> parseJwtPayload(String token) {
        try {
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            String[] parts = token.split("\\.");
            if (parts.length < 2) {
                return Map.of();
            }
            String payloadJson = new String(java.util.Base64.getUrlDecoder().decode(parts[1]), java.nio.charset.StandardCharsets.UTF_8);
            return new com.fasterxml.jackson.databind.ObjectMapper().readValue(payloadJson, Map.class);
        } catch (Exception e) {
            return Map.of();
        }
    }

    private static class UserDetails {
        private final Long id;
        private final String email;
        private final String organizationId;
        private final String userType;

        public UserDetails(Long id, String email, String organizationId, String userType) {
            this.id = id;
            this.email = email;
            this.organizationId = organizationId;
            this.userType = userType;
        }

        public Long getId() { return id; }
        public String getEmail() { return email; }
        public String getOrganizationId() { return organizationId; }
        public String getUserType() { return userType; }
    }
}
