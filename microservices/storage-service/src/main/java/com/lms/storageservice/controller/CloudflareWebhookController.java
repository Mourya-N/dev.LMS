// src/main/java/com/lms/storageservice/controller/CloudflareWebhookController.java
package com.lms.storageservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.lms.storageservice.model.LiveInput;
import com.lms.storageservice.service.CloudflareLiveService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/webhook")
@RequiredArgsConstructor
@Slf4j
public class CloudflareWebhookController {

    private final CloudflareLiveService liveService;

    @Value("${streaming.webhook-secret:}")
    private String webhookSecret;

    @PostMapping("/cloudflare")
    public ResponseEntity<Void> handleWebhook(@RequestBody JsonNode payload) {
        log.info("Webhook payload: {}", payload);
        String event = payload.path("event").asText();
        JsonNode result = payload.path("result");

        // Cloudflare webhook for live inputs usually contains result.live_input.uid
        String uid = null;
        if (result.has("live_input")) {
            uid = result.path("live_input").path("uid").asText(null);
        } else if (result.has("uid")) {
            uid = result.path("uid").asText(null);
        }

        if (uid == null) return ResponseEntity.noContent().build();

        Optional<LiveInput> opt = liveService.findByUid(uid);
        if (opt.isEmpty()) return ResponseEntity.noContent().build();

        LiveInput li = opt.get();

        if ("live_input.connected".equals(event)) {
            li.setStatus("STREAMING");
        } else if ("live_input.disconnected".equals(event)) {
            li.setStatus("STOPPED");
        } else if ("video.ready".equals(event) || payload.path("readyToStream").asBoolean(false)) {
            li.setStatus("READY");
        }

        liveService.save(li);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/cloudinary")
    public ResponseEntity<Void> handleCloudinaryWebhook(
            @RequestHeader(value = "X-Webhook-Secret", required = false) String providedSecret,
            @RequestBody JsonNode payload) {
        if (webhookSecret != null && !webhookSecret.isBlank() && !webhookSecret.equals(providedSecret)) {
            return ResponseEntity.status(401).build();
        }

        String notificationType = payload.path("notification_type").asText("");
        String publicId = payload.path("public_id").asText("");
        String currentStatus = payload.path("status").asText("");

        if (publicId.isBlank()) {
            return ResponseEntity.noContent().build();
        }

        String status = mapCloudinaryStatus(notificationType, currentStatus);
        if (status == null) {
            return ResponseEntity.noContent().build();
        }

        Optional<LiveInput> direct = liveService.findByUid(publicId);
        LiveInput li = direct.orElseGet(() -> liveService.findByUidPart(publicId).orElse(null));
        if (li == null) {
            return ResponseEntity.noContent().build();
        }

        li.setStatus(status);
        liveService.save(li);
        return ResponseEntity.ok().build();
    }

    private String mapCloudinaryStatus(String notificationType, String providerStatus) {
        String normalizedEvent = (notificationType + " " + providerStatus).toLowerCase();
        if (normalizedEvent.contains("start") || normalizedEvent.contains("active") || normalizedEvent.contains("live")) {
            return "STREAMING";
        }
        if (normalizedEvent.contains("stop") || normalizedEvent.contains("end") || normalizedEvent.contains("disconnect")) {
            return "STOPPED";
        }
        if (normalizedEvent.contains("ready")) {
            return "READY";
        }
        return null;
    }
}
