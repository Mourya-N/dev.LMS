package com.lms.notification.service;

import com.lms.notification.dto.InAppNotificationRequestDTO;
import com.lms.notification.dto.StudentNotificationResponseDTO;
import com.lms.notification.entity.InAppNotification;
import com.lms.notification.repository.InAppNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InAppNotificationService {

    private final InAppNotificationRepository repository;
    private final SimpMessagingTemplate messagingTemplate;

    // Registry for active SSE Emitters keyed by studentId
    private final Map<Long, List<SseEmitter>> sseRegistry = new ConcurrentHashMap<>();

    @Transactional
    public List<InAppNotification> createNotifications(InAppNotificationRequestDTO dto) {
        if (dto.getUserIds() == null || dto.getUserIds().isEmpty()) {
            return List.of();
        }

        List<InAppNotification> toSave = new ArrayList<>();
        for (Long userId : dto.getUserIds()) {
            // Idempotency / Duplicate Check
            boolean alreadyExists = repository.existsByUserIdAndTypeAndReferenceIdAndTitle(
                    userId, dto.getType(), dto.getReferenceId(), dto.getTitle());
            if (alreadyExists) {
                log.debug("Skipping duplicate notification for userId={}, type={}, title={}", 
                        userId, dto.getType(), dto.getTitle());
                continue;
            }

            toSave.add(InAppNotification.builder()
                    .userId(userId)
                    .title(dto.getTitle())
                    .message(dto.getMessage())
                    .type(dto.getType())
                    .referenceId(dto.getReferenceId())
                    .redirectUrl(dto.getRedirectUrl())
                    .isRead(false)
                    .createdAt(LocalDateTime.now())
                    .build());
        }

        if (toSave.isEmpty()) {
            return List.of();
        }

        List<InAppNotification> saved = repository.saveAll(toSave);
        log.info("Saved {} in-app notifications of type {} for users.", saved.size(), dto.getType());

        // Broadcast notifications in real-time via SSE
        // Group by userId to send one unread-count update per user, not per notification
        java.util.Set<Long> notifiedUsers = new java.util.LinkedHashSet<>();
        for (InAppNotification notif : saved) {
            pushNotificationRealtime(notif);
            notifiedUsers.add(notif.getUserId());
        }

        // Push updated unread count for each user after all notifications are broadcast
        for (Long userId : notifiedUsers) {
            pushUnreadCountRealtime(userId);
        }

        return saved;
    }

    @Async("emailExecutor")
    @Transactional
    public CompletableFuture<Void> createNotificationsAsync(InAppNotificationRequestDTO dto) {
        createNotifications(dto);
        return CompletableFuture.completedFuture(null);
    }

    @Transactional(readOnly = true)
    public StudentNotificationResponseDTO getStudentNotifications(Long studentId, Pageable pageable, Boolean unreadOnly) {
        Page<InAppNotification> page;
        if (Boolean.TRUE.equals(unreadOnly)) {
            page = repository.findByUserIdAndIsReadOrderByCreatedAtDesc(studentId, false, pageable);
        } else {
            page = repository.findByUserIdOrderByCreatedAtDesc(studentId, pageable);
        }

        List<InAppNotification> content = page.getContent();
        List<InAppNotification> unread = content.stream()
                .filter(n -> !n.isRead())
                .collect(Collectors.toList());

        List<InAppNotification> read = content.stream()
                .filter(InAppNotification::isRead)
                .collect(Collectors.toList());

        long unreadCount = repository.countUnreadByUserId(studentId);

        return StudentNotificationResponseDTO.builder()
                .unreadNotifications(unread)
                .readNotifications(read)
                .unreadCount(unreadCount)
                .totalCount(page.getTotalElements())
                .build();
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        repository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            repository.save(n);
            log.info("Marked in-app notification {} as read", notificationId);
            pushUnreadCountRealtime(n.getUserId());
        });
    }

    @Transactional
    public void markAllAsRead(Long studentId) {
        int updated = repository.markAllAsReadForUser(studentId);
        log.info("Marked all {} unread notifications as read for student {}", updated, studentId);
        pushUnreadCountRealtime(studentId);
    }

    @Transactional
    public void deleteNotification(Long notificationId) {
        repository.findById(notificationId).ifPresent(n -> {
            repository.delete(n);
            log.info("Deleted in-app notification {}", notificationId);
            pushUnreadCountRealtime(n.getUserId());
        });
    }

    @Transactional
    public void deleteAllNotificationsForUser(Long studentId) {
        repository.deleteByUserId(studentId);
        log.info("Deleted all in-app notifications for student {}", studentId);
        pushUnreadCountRealtime(studentId);
    }

    // SSE Registration
    public SseEmitter subscribe(Long studentId) {
        // Timeout: 30 minutes
        SseEmitter emitter = new SseEmitter(1800000L);
        
        List<SseEmitter> userEmitters = sseRegistry.computeIfAbsent(studentId, k -> new CopyOnWriteArrayList<>());
        userEmitters.add(emitter);

        emitter.onCompletion(() -> userEmitters.remove(emitter));
        emitter.onTimeout(() -> userEmitters.remove(emitter));
        emitter.onError((e) -> userEmitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event()
                    .name("INIT")
                    .data("Connected successfully to Real-Time Notification Stream"));
        } catch (Exception e) {
            userEmitters.remove(emitter);
        }

        log.info("Registered SSE Emitter for studentId: {}, active connections: {}", studentId, userEmitters.size());
        return emitter;
    }

    private void pushNotificationRealtime(InAppNotification notif) {
        // 1. Push via SSE
        List<SseEmitter> userEmitters = sseRegistry.get(notif.getUserId());
        if (userEmitters != null && !userEmitters.isEmpty()) {
            List<SseEmitter> deadEmitters = new ArrayList<>();
            for (SseEmitter emitter : userEmitters) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("notification")
                            .data(notif));
                } catch (Exception e) {
                    deadEmitters.add(emitter);
                }
            }
            userEmitters.removeAll(deadEmitters);
        }

        // 2. Push via STOMP WebSocket
        try {
            messagingTemplate.convertAndSend("/topic/notifications/" + notif.getUserId(), notif);
        } catch (Exception e) {
            log.error("Failed to push notification via STOMP: {}", e.getMessage());
        }
    }

    private void pushUnreadCountRealtime(Long studentId) {
        long unreadCount = repository.countUnreadByUserId(studentId);
        
        // 1. Push count via SSE
        List<SseEmitter> userEmitters = sseRegistry.get(studentId);
        if (userEmitters != null && !userEmitters.isEmpty()) {
            List<SseEmitter> deadEmitters = new ArrayList<>();
            for (SseEmitter emitter : userEmitters) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("unread-count")
                            .data(Map.of("unreadCount", unreadCount)));
                } catch (Exception e) {
                    deadEmitters.add(emitter);
                }
            }
            userEmitters.removeAll(deadEmitters);
        }

        // 2. Push count via STOMP WebSocket
        try {
            messagingTemplate.convertAndSend("/topic/notifications/" + studentId + "/unread-count", unreadCount);
        } catch (Exception e) {
            log.error("Failed to push unread count via STOMP: {}", e.getMessage());
        }
    }
}
