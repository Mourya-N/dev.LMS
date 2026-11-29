package com.lms.contentservice.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-chat")
public class AiChatController {

    @Value("${gemini.api-key}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping("/ask")
    public ResponseEntity<Map<String, String>> askQuestion(@RequestBody Map<String, String> body) {
        String question = body.get("question");

        String prompt = """
            You are a helpful AI tutor inside an LMS. 
            Answer any questions clearly, whether they are related to this application, study, programming, or anything else.

            User Question: %s
            """.formatted(question);

        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);
        
        Map<String, Object> contentObj = new HashMap<>();
        contentObj.put("parts", List.of(part));
        
        requestBody.put("contents", List.of(contentObj));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + geminiApiKey;

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map responseBody = response.getBody();
            
            String answer = "";
            if (responseBody != null && responseBody.containsKey("candidates")) {
                List candidates = (List) responseBody.get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map firstCandidate = (Map) candidates.get(0);
                    if (firstCandidate != null && firstCandidate.containsKey("content")) {
                        Map contentMap = (Map) firstCandidate.get("content");
                        if (contentMap != null && contentMap.containsKey("parts")) {
                            List parts = (List) contentMap.get("parts");
                            if (parts != null && !parts.isEmpty()) {
                                Map firstPart = (Map) parts.get(0);
                                if (firstPart != null && firstPart.containsKey("text")) {
                                    answer = (String) firstPart.get("text");
                                }
                            }
                        }
                    }
                }
            }

            if (answer == null || answer.isEmpty()) {
                answer = "Sorry, I couldn't generate an answer. Please try again.";
            }

            answer = answer.replaceAll("\\n{2,}", "\n\n").trim();

            return ResponseEntity.ok(Map.of("answer", answer));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("answer", "Error communicating with Gemini AI. Please check server configuration."));
        }
    }
}
