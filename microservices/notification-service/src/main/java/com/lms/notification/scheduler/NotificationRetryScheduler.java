package com.lms.notification.scheduler;

import com.lms.notification.entity.Notification;
import com.lms.notification.entity.enums.NotificationStatus;
import com.lms.notification.repository.NotificationRepository;
import com.lms.notification.service.EmailService;
import lombok.extern.slf4j.Slf4j;
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class NotificationRetryScheduler {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private static final int MAX_RETRY = 3;
    private static final int BATCH_SIZE = 50;

    @Scheduled(fixedDelay = 60000)
    @SchedulerLock(name = "retryFailedNotificationsTask", lockAtMostFor = "5m", lockAtLeastFor = "10s")
    public void retryFailedNotifications() {
        log.info("🔄 Starting notification retry batch processing...");

        List<Notification> retryList = notificationRepository
                .findByStatus(NotificationStatus.RETRY_PENDING, PageRequest.of(0, BATCH_SIZE))
                .getContent();

        if (retryList.isEmpty()) {
            log.debug("✨ No notifications found in RETRY_PENDING status.");
            return;
        }

        log.info("📦 Found {} notifications for retry", retryList.size());

        for (Notification n : retryList) {
            processRetry(n);
        }
    }

    private void processRetry(Notification n) {
        try {
            if (n.getRetryCount() >= MAX_RETRY) {
                log.warn("🚫 Max retries ({}) reached for Notification ID: {}. Marking as FAILED.", MAX_RETRY, n.getId());
                n.setStatus(NotificationStatus.FAILED);
                notificationRepository.save(n);
                broadcastUpdate(n);
                return;
            }

            log.debug("📤 Retrying email for ID: {} (Attempt: {})", n.getId(), n.getRetryCount() + 1);
            
            boolean sent = emailService.sendEmail(
                    n.getEmail(),
                    n.getTitle(),
                    n.getMessage()
            );

            if (sent) {
                log.info("✅ Retry successful for Notification ID: {}", n.getId());
                n.setStatus(NotificationStatus.SENT);
                n.setSentAt(LocalDateTime.now());
            } else {
                n.setRetryCount(n.getRetryCount() + 1);
                n.setStatus(NotificationStatus.RETRY_PENDING);
                log.warn("⚠️ Retry attempt {} failed for ID: {}", n.getRetryCount(), n.getId());
            }

        } catch (Exception e) {
            log.error("💥 Critical error during retry for ID {}: {}", n.getId(), e.getMessage());
            n.setRetryCount(n.getRetryCount() + 1);
            n.setStatus(NotificationStatus.RETRY_PENDING);
        }

        notificationRepository.save(n);
        broadcastUpdate(n);
    }

    private void broadcastUpdate(Object data) {
        try {
            messagingTemplate.convertAndSend("/topic/notifications", data);
            log.debug("📡 Broadcasted retry update to /topic/notifications");
        } catch (Exception e) {
            log.warn("⚠️ WebSocket broadcast failed: {}", e.getMessage());
        }
    }
}
