// src/main/java/com/lms/storageservice/controller/LiveController.java
package com.lms.storageservice.controller;

import com.lms.storageservice.dto.LiveSessionRequestDTO;
import com.lms.storageservice.model.LiveInput;
import com.lms.storageservice.service.CloudflareLiveService;
import com.lms.storageservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.kafka.core.KafkaTemplate;
import com.lms.storageservice.dto.NotificationEvent;
import com.lms.storageservice.dto.LMSNotificationEvent;

@RestController
@RequestMapping("/api/live")
@RequiredArgsConstructor
public class LiveController {

    private final CloudflareLiveService liveService;
    private final JwtUtil jwtUtil;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @PostMapping("/session")
    public ResponseEntity<?> createSession(
            @RequestHeader("Authorization") String authorization,
            @RequestBody LiveSessionRequestDTO dto) {
        if (dto.getClassId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "classId is required"));
        }
        String label = dto.getLabel() != null ? dto.getLabel() : "Class-" + dto.getClassId();

        if (liveService.isYouTubeProvider()) {
            try {
                LiveInput youtubeSession = liveService.createOrGetYouTubeInput(
                        dto.getClassId(),
                        label,
                        authorization,
                        dto.getScheduledAt(),
                        dto.getYoutubeVideoId(),
                        dto.getYoutubeWatchUrl(),
                        dto.getYoutubeEmbedUrl(),
                        dto.getIngestUrl()
                );
                return ResponseEntity.ok(instructorResponse(youtubeSession));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            }
        }

        try {
            LiveInput li = liveService.createOrGetSession(dto.getClassId(), label, authorization, dto.getScheduledAt());
            return ResponseEntity.ok(instructorResponse(li));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/youtube/session")
    public ResponseEntity<?> createYouTubeSession(
            @RequestHeader("Authorization") String authorization,
            @RequestBody LiveSessionRequestDTO dto) {
        if (dto.getClassId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "classId is required"));
        }
        String label = dto.getLabel() != null ? dto.getLabel() : "Class-" + dto.getClassId();
        try {
            LiveInput li = liveService.createOrGetYouTubeInput(
                    dto.getClassId(),
                    label,
                    authorization,
                    dto.getScheduledAt(),
                    dto.getYoutubeVideoId(),
                    dto.getYoutubeWatchUrl(),
                    dto.getYoutubeEmbedUrl(),
                    dto.getIngestUrl()
            );
            return ResponseEntity.ok(instructorResponse(li));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // Instructor starts class -> create live input if not exists
    @PostMapping("/start/{classId}")
    public ResponseEntity<?> startForInstructor(
            @PathVariable Long classId,
            @RequestHeader("Authorization") String authorization,
            @RequestBody(required = false) Map<String, Object> body) {
        // TODO: check user role is instructor for class (auth)
        String label = body != null && body.get("label") != null ? (String) body.get("label") : "Class-" + classId;
        Instant scheduledAt = body != null && body.get("scheduledAt") != null
                ? Instant.parse((String) body.get("scheduledAt"))
                : null;

        LiveInput existing = liveService.getByClassId(classId);
        if (existing != null) {
            return ResponseEntity.ok(instructorResponse(existing));
        }

        LiveInput li;
        if (liveService.isYouTubeProvider()) {
            String youtubeVideoId = body != null && body.get("youtubeVideoId") != null ? String.valueOf(body.get("youtubeVideoId")) : null;
            String youtubeWatchUrl = body != null && body.get("youtubeWatchUrl") != null ? String.valueOf(body.get("youtubeWatchUrl")) : null;
            String youtubeEmbedUrl = body != null && body.get("youtubeEmbedUrl") != null ? String.valueOf(body.get("youtubeEmbedUrl")) : null;
            String ingestUrl = body != null && body.get("ingestUrl") != null ? String.valueOf(body.get("ingestUrl")) : null;
            try {
                li = liveService.createOrGetYouTubeInput(
                        classId,
                        label,
                        authorization,
                        scheduledAt != null ? scheduledAt.toString() : null,
                        youtubeVideoId,
                        youtubeWatchUrl,
                        youtubeEmbedUrl,
                        ingestUrl
                );
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
            }
        } else if (liveService.isCloudinaryProvider()) {
            li = liveService.createOrGetCloudinaryInput(classId, label, authorization, scheduledAt);
        } else {
            li = liveService.createLiveInputForClass(classId, label, authorization, scheduledAt);
        }

        sendLiveStartNotification(li);
        return ResponseEntity.ok(instructorResponse(li));
    }

    // Students call to get playback info for the class
    @GetMapping("/info/{classId}")
    public ResponseEntity<?> info(@PathVariable Long classId) {
        LiveInput li = liveService.getByClassId(classId);
        if (li == null) return ResponseEntity.notFound().build();
        // Only return playback URL; ingestUrl is secret and not returned to students
        Map<String, Object> response = new HashMap<>();
        response.put("uid", li.getUid());
        response.put("playbackUrl", li.getWebRtcPlaybackUrl());
        response.put("status", li.getStatus());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{uid}")
    public ResponseEntity<?> delete(@PathVariable String uid) {
        boolean ok = liveService.deleteLiveInput(uid);
        return ok ? ResponseEntity.ok(Map.of("deleted", true)) : ResponseEntity.status(500).body(Map.of("deleted", false));
    }

    @PostMapping("/session/{classId}/start")
    public ResponseEntity<?> markStarted(@PathVariable Long classId) {
        try {
            LiveInput li = liveService.updateStatusByClassId(classId, "STREAMING");
            return ResponseEntity.ok(instructorResponse(li));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/session/{classId}/stop")
    public ResponseEntity<?> markStopped(@PathVariable Long classId) {
        try {
            LiveInput li = liveService.updateStatusByClassId(classId, "STOPPED");
            return ResponseEntity.ok(instructorResponse(li));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<LiveInput>> listSessions(@RequestHeader("Authorization") String authorization) {
        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        return ResponseEntity.ok(liveService.listByOrganization(orgId));
    }

    @PostMapping("/sync")
    public ResponseEntity<String> syncLiveInputs() {
        liveService.syncLiveInputs();
        return ResponseEntity.ok("Live inputs synced successfully");
    }

    private Map<String, Object> instructorResponse(LiveInput li) {
        Map<String, Object> response = new HashMap<>();

        if (liveService.isCloudinaryProvider()) {
            response.put("provider", "CLOUDINARY");
            response.put("uid", li.getUid());
            response.put("ingestUrl", li.getWebRtcIngestUrl());
            response.put("streamKey", extractStreamKey(li.getWebRtcIngestUrl()));
            response.put("playbackUrl", li.getWebRtcPlaybackUrl());
            response.put("playerLink", liveService.getCloudinaryPlayerLink());
            response.put("status", li.getStatus());
            return response;
        }

        if (liveService.isYouTubeProvider()) {
            response.put("provider", "YOUTUBE");
            response.put("uid", li.getUid());
            response.put("ingestUrl", li.getWebRtcIngestUrl());
            response.put("playbackUrl", li.getWebRtcPlaybackUrl());
            response.put("watchUrl", "https://www.youtube.com/watch?v=" + li.getUid());
            response.put("status", li.getStatus());
            return response;
        }

        response.put("provider", "CLOUDFLARE");
        response.put("uid", li.getUid());
        response.put("ingestUrl", li.getWebRtcIngestUrl());
        response.put("playbackUrl", li.getWebRtcPlaybackUrl());
        response.put("status", li.getStatus());
        return response;
    }

    private String extractStreamKey(String ingestUrl) {
        if (ingestUrl == null || ingestUrl.isBlank()) {
            return null;
        }
        int idx = ingestUrl.lastIndexOf('/');
        if (idx < 0 || idx == ingestUrl.length() - 1) {
            return null;
        }
        return ingestUrl.substring(idx + 1);
    }

    private void sendLiveStartNotification(LiveInput li) {
        if (li == null) return;
        
        // Publish live class event to Kafka
        try {
            LMSNotificationEvent event = LMSNotificationEvent.builder()
                    .eventType("LIVE_CLASS_SCHEDULED")
                    .referenceId(li.getClassId())
                    .title("Live Class Scheduled")
                    .message("A new live class has been scheduled: " + li.getLabel())
                    .courseId(li.getOrganizationId()) // Mapping organizationId to courseId so consumer notifies organization
                    .redirectUrl("/student/live-classes/" + li.getClassId())
                    .createdAt(java.time.LocalDateTime.now())
                    .build();
            kafkaTemplate.send("liveclass-events", event);
        } catch (Exception e) {
            System.err.println("Failed to send Kafka live class publish event: " + e.getMessage());
        }

        try {
            NotificationEvent event = NotificationEvent.builder()
                    .type(NotificationEvent.NotificationType.BOTH)
                    .organizationId(li.getOrganizationId())
                    .subject("Live Class Started")
                    .message("A new live class has started: " + li.getLabel())
                    .link("/student/live/" + li.getClassId())
                    .build();
            kafkaTemplate.send("lms-notifications", event);
        } catch (Exception e) {
            System.err.println("Failed to send Kafka notification for live class: " + e.getMessage());
        }
    }
}
