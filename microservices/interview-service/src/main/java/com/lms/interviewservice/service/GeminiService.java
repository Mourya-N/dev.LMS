package com.lms.interviewservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    @Value("${gemini.api-key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final List<String> MODELS = List.of(
        "gemini-flash-lite-latest",
        "gemini-3.1-flash-lite",
        "gemini-2.5-flash"
    );

    public String generateContent(String prompt) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            log.error("Gemini API key is not configured.");
            return "";
        }

        // Build Gemini request body format
        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt);

        Map<String, Object> contentPart = new HashMap<>();
        contentPart.put("parts", List.of(textPart));

        Map<String, Object> body = new HashMap<>();
        body.put("contents", List.of(contentPart));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        for (String modelName : MODELS) {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + modelName + ":generateContent?key=" + apiKey;
            try {
                log.info("Sending request to Gemini API using model: {}", modelName);
                ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    JsonNode root = objectMapper.readTree(response.getBody());
                    
                    if (root.has("error")) {
                        log.warn("Gemini returned error in response body for model {}: {}", modelName, root.get("error").get("message").asText());
                        continue;
                    }
                    
                    JsonNode textNode = root.path("candidates").get(0).path("content").path("parts").get(0).path("text");
                    if (!textNode.isMissingNode()) {
                        String text = textNode.asText().trim();
                        if (!text.isEmpty()) {
                            log.info("Successfully received response from Gemini API using model: {}", modelName);
                            return text;
                        }
                    }
                } else {
                    log.warn("Gemini API returned error code for model {}: {}, body: {}", modelName, response.getStatusCode(), response.getBody());
                }
            } catch (Exception e) {
                log.warn("Failed to fetch response from Gemini API for model {}: {}", modelName, e.getMessage());
            }
        }
        
        log.error("All Gemini models failed to generate content.");
        return "";
    }
}
