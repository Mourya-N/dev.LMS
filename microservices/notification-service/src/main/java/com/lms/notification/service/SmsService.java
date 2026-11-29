package com.lms.notification.service;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;
import lombok.extern.slf4j.Slf4j;
import java.util.*;

@Service
@Slf4j
public class SmsService {

    @Value("${msg91.authkey:}")
    private String authKey;

    @Value("${msg91.sender:SKYLLX}")
    private String senderId;

    @Value("${msg91.route:4}")
    private String route;

    /**
     * Sends an SMS using the MSG91 Flow API.
     *
     * @param phone The recipient's phone number.
     * @param templateId The pre-configured MSG91 Flow Template ID.
     * @param variables The dynamic key-value pairs representing template variables.
     * @return true if successfully delivered; false otherwise.
     */
    public boolean sendSms(String phone, String templateId, Map<String, String> variables) {
        if (authKey == null || authKey.trim().isEmpty()) {
            log.warn("⚠️ MSG91 Auth Key is missing. Skipping SMS delivery to {}", phone);
            return false;
        }

        if (templateId == null || templateId.trim().isEmpty()) {
            log.warn("⚠️ MSG91 Template ID is missing. Skipping SMS delivery to {}", phone);
            return false;
        }

        try {
            String url = "https://control.msg91.com/api/v5/flow/";

            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.set("authkey", authKey.trim());
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Structure the payload for MSG91 Flow API
            Map<String, Object> payload = new HashMap<>();
            payload.put("template_id", templateId.trim());
            payload.put("sender", senderId.trim());
            payload.put("route", route.trim());

            // Prepare recipient list (flow supports sending to multiple, but we send to one at a time here)
            Map<String, Object> recipient = new HashMap<>();
            
            // Format phone number to clean it up
            String cleanedPhone = phone.trim();
            if (cleanedPhone.startsWith("+")) {
                cleanedPhone = cleanedPhone.substring(1);
            }
            recipient.put("mobiles", cleanedPhone);

            // Add all template variables directly into the recipient object
            if (variables != null) {
                recipient.putAll(variables);
            }

            payload.put("recipients", Collections.singletonList(recipient));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

            log.info("📤 Sending MSG91 Flow SMS to {} using template {}", cleanedPhone, templateId);
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            log.info("📥 MSG91 Response: {}", response.getBody());

            return response.getStatusCode().is2xxSuccessful();

        } catch (Exception e) {
            log.error("💥 Failed to send MSG91 SMS to {}: {}", phone, e.getMessage());
            return false;
        }
    }

    @Value("${vonage.api-key:}")
    private String vonageApiKey;

    @Value("${vonage.api-secret:}")
    private String vonageApiSecret;

    @Value("${vonage.from:Vonage}")
    private String vonageFrom;

    private com.vonage.client.VonageClient vonageClient;

    private synchronized com.vonage.client.VonageClient getVonageClient() {
        if (vonageClient == null) {
            if (vonageApiKey != null && !vonageApiKey.trim().isEmpty() &&
                vonageApiSecret != null && !vonageApiSecret.trim().isEmpty()) {
                vonageClient = com.vonage.client.VonageClient.builder()
                        .apiKey(vonageApiKey.trim())
                        .apiSecret(vonageApiSecret.trim())
                        .build();
            }
        }
        return vonageClient;
    }

    public boolean sendVonageSms(String to, String text) {
        log.info("📤 Attempting to send Vonage SMS to {}", to);
        com.vonage.client.VonageClient client = getVonageClient();
        if (client == null) {
            log.warn("⚠️ Vonage Client is not initialized (missing API key or secret). Logging message instead: {}", text);
            return false;
        }
        try {
            String from = (vonageFrom != null && !vonageFrom.isBlank()) ? vonageFrom.trim() : "Vonage";
            
            String cleanedPhone = to.trim();
            if (cleanedPhone.startsWith("+")) {
                cleanedPhone = cleanedPhone.substring(1);
            }
            
            com.vonage.client.sms.messages.TextMessage message = new com.vonage.client.sms.messages.TextMessage(
                    from,
                    cleanedPhone,
                    text
            );
            
            com.vonage.client.sms.SmsSubmissionResponse response = client.getSmsClient().submitMessage(message);
            if (response.getMessages().get(0).getStatus() == com.vonage.client.sms.MessageStatus.OK) {
                log.info("✅ Vonage SMS sent successfully to {}", to);
                return true;
            } else {
                log.error("❌ Vonage SMS delivery failed: {}", response.getMessages().get(0).getErrorText());
                return false;
            }
        } catch (Exception e) {
            log.error("💥 Failed to send Vonage SMS to {}: {}", to, e.getMessage(), e);
            return false;
        }
    }
}
