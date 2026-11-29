package com.lms.authservice.controller;

import com.lms.authservice.dto.AdminLoginRequest;
import com.lms.authservice.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody AdminLoginRequest request,
            jakarta.servlet.http.HttpServletResponse response) {
        System.out.println("Logging in: " + request.getEmail());
        Map<String, String> tokens = authService.login(request);

        org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", tokens.get("refreshToken"))
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(15 * 24 * 60 * 60) // 15 days
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

        return ResponseEntity.ok(Map.of("token", tokens.get("token")));
    }

    @PostMapping("/oauth-login")
    public ResponseEntity<?> oauthLogin(
            @RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletResponse response) {
        String provider = body.get("provider");
        String idToken = body.get("idToken");
        if (provider == null || idToken == null) {
            return ResponseEntity.badRequest().body("Missing provider or idToken");
        }

        try {
            Map<String, String> tokens = authService.oauthLogin(provider, idToken);

            org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", tokens.get("refreshToken"))
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(15 * 24 * 60 * 60) // 15 days
                    .build();
            response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

            return ResponseEntity.ok(Map.of("token", tokens.get("token")));
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(
            @CookieValue(name = "refreshToken", required = false) String refreshToken,
            @RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null) {
            return ResponseEntity.badRequest().body("Missing email");
        }
        if (refreshToken == null) {
            return ResponseEntity.status(401).body("Missing refresh token cookie");
        }

        try {
            String token = authService.refreshAccessToken(email, refreshToken);
            return ResponseEntity.ok(Map.of("token", token));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletResponse response) {
        String email = body.get("email");
        if (email == null) {
            return ResponseEntity.badRequest().body("Email is required");
        }
        authService.logout(email);

        org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

        return ResponseEntity.ok("Logged out successfully");
    }

    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("pong");
    }

}
