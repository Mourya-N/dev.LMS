package com.lms.notification.controller;

import com.lms.notification.dto.InAppNotificationRequestDTO;
import com.lms.notification.dto.StudentNotificationResponseDTO;
import com.lms.notification.service.InAppNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

@RestController
@RequestMapping({"/api/notifications", "/notifications"})
@RequiredArgsConstructor
@Slf4j
public class InAppNotificationController {

    private final InAppNotificationService service;

    @PostMapping
    public ResponseEntity<String> createNotifications(@RequestBody InAppNotificationRequestDTO dto) {
        log.info("Received request to create in-app notifications for {} users", 
                dto.getUserIds() != null ? dto.getUserIds().size() : 0);
        service.createNotificationsAsync(dto);
        return ResponseEntity.ok("In-app notifications creation triggered");
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<StudentNotificationResponseDTO> getNotifications(
            @PathVariable("studentId") Long studentId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            @RequestParam(value = "unreadOnly", defaultValue = "false") boolean unreadOnly,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "direction", defaultValue = "desc") String direction) {
        log.info("Fetching notifications for studentId: {}, page: {}, size: {}, unreadOnly: {}, sortBy: {}, direction: {}", 
                studentId, page, size, unreadOnly, sortBy, direction);
        
        Sort sort = Sort.by(Sort.Direction.fromString(direction), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        
        StudentNotificationResponseDTO response = service.getStudentNotifications(studentId, pageable, unreadOnly);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/student/{studentId}/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@PathVariable("studentId") Long studentId) {
        log.info("Fetching unread count for studentId: {}", studentId);
        long count = service.getStudentNotifications(studentId, PageRequest.of(0, 1), false).getUnreadCount();
        return ResponseEntity.ok(Map.of("unreadCount", count));
    }

    // Server-Sent Events Endpoint
    @GetMapping(value = "/student/{studentId}/sse", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribe(@PathVariable("studentId") Long studentId) {
        log.info("New real-time SSE subscription requested for studentId: {}", studentId);
        return service.subscribe(studentId);
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable("notificationId") Long notificationId) {
        log.info("Request to mark notification {} as read", notificationId);
        service.markAsRead(notificationId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/student/{studentId}/read-all")
    public ResponseEntity<Void> markAllAsRead(@PathVariable("studentId") Long studentId) {
        log.info("Request to mark all notifications as read for student {}", studentId);
        service.markAllAsRead(studentId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{notificationId}")
    public ResponseEntity<Void> deleteNotification(@PathVariable("notificationId") Long notificationId) {
        log.info("Request to delete notification {}", notificationId);
        service.deleteNotification(notificationId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/student/{studentId}")
    public ResponseEntity<Void> deleteAllNotifications(@PathVariable("studentId") Long studentId) {
        log.info("Request to delete all notifications for student {}", studentId);
        service.deleteAllNotificationsForUser(studentId);
        return ResponseEntity.ok().build();
    }
}
