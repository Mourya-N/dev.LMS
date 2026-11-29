package com.lms.userservice.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Base64;
import java.util.Collections;

@Service
@Slf4j
public class OAuthVerifierService {

    @Value("${oauth.google.client-id}")
    private String googleClientId;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String verifyGoogleToken(String idToken) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken token = verifier.verify(idToken);
            if (token == null) {
                throw new IllegalArgumentException("Invalid Google ID token");
            }

            GoogleIdToken.Payload payload = token.getPayload();
            String email = payload.getEmail();
            Boolean emailVerified = payload.getEmailVerified();

            if (email == null || !Boolean.TRUE.equals(emailVerified)) {
                throw new IllegalArgumentException("Google account email not verified");
            }

            log.info("Google OAuth token verified for email: {}", email);
            return email;

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("Google token verification failed", e);
            throw new IllegalArgumentException("Failed to verify Google token: " + e.getMessage());
        }
    }

    public String verifyMicrosoftToken(String idToken) {
        try {
            String[] parts = idToken.split("\\.");
            if (parts.length < 2) {
                throw new IllegalArgumentException("Invalid Microsoft token format");
            }

            String payloadEncoded = parts[1];
            // Pad to multiple of 4
            int pad = (4 - payloadEncoded.length() % 4) % 4;
            payloadEncoded = payloadEncoded + "=".repeat(pad);

            String payloadJson = new String(Base64.getUrlDecoder().decode(payloadEncoded));
            JsonNode payload = objectMapper.readTree(payloadJson);

            String email = null;
            if (payload.has("email") && !payload.get("email").isNull()) {
                email = payload.get("email").asText();
            } else if (payload.has("preferred_username")) {
                email = payload.get("preferred_username").asText();
            } else if (payload.has("upn")) {
                email = payload.get("upn").asText();
            }

            if (email == null || email.isBlank()) {
                throw new IllegalArgumentException("Could not extract email from Microsoft token");
            }

            log.info("Microsoft OAuth token decoded for email: {}", email);
            return email;

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.error("Microsoft token verification failed", e);
            throw new IllegalArgumentException("Failed to verify Microsoft token: " + e.getMessage());
        }
    }
}
