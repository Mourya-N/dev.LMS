package com.lms.authservice.service;

import com.lms.authservice.dto.AdminDTO;
import com.lms.authservice.client.AdminAuthClient;
import com.lms.authservice.dto.AdminLoginRequest;
import com.lms.authservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final AdminAuthClient adminAuthClient;
    private final JwtUtil jwtUtil;
    private final com.lms.authservice.repository.RefreshTokenRepository refreshTokenRepository;
    private final OAuthVerifierService oAuthVerifierService;


    @org.springframework.transaction.annotation.Transactional
    public Map<String, String> login(AdminLoginRequest request) {
        AdminDTO admin  = adminAuthClient.authenticate(request.getEmail(),
                        request.getPassword());

        System.out.println("🔥 Full AdminDTO from Feign: " + admin);

        if (!admin.isApproved()) {
            throw new RuntimeException("Admin not approved yet");
        }

        Map<String, Object> claims = new HashMap<>();
        claims.put("id", admin.getId());
        claims.put("name", admin.getName());
        claims.put("role", admin.getRole());
        claims.put("organizationId", admin.getOrganizationId());
        claims.put("organizationName", admin.getOrganizationName());

        System.out.println("JWT Claims: " + claims);

        String accessToken = jwtUtil.generateToken(admin.getEmail(), claims);

        // Generate refresh token
        String refreshToken = java.util.UUID.randomUUID().toString();

        com.lms.authservice.entity.RefreshToken rf = refreshTokenRepository.findByEmail(admin.getEmail())
                .orElse(new com.lms.authservice.entity.RefreshToken());
        rf.setEmail(admin.getEmail());
        rf.setToken(refreshToken);
        rf.setExpiryDate(java.time.Instant.now().plus(15, java.time.temporal.ChronoUnit.DAYS)); // 15 days
        refreshTokenRepository.save(rf);

        Map<String, String> tokens = new HashMap<>();
        tokens.put("token", accessToken);
        tokens.put("refreshToken", refreshToken);
        return tokens;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public String refreshAccessToken(String email, String incomingRefreshToken) {
        com.lms.authservice.entity.RefreshToken storedToken = refreshTokenRepository.findByToken(incomingRefreshToken)
                .orElseThrow(() -> new IllegalStateException("Invalid or expired refresh token"));

        if (!storedToken.getEmail().equals(email)) {
            throw new IllegalStateException("Invalid or expired refresh token");
        }

        if (storedToken.getExpiryDate().isBefore(java.time.Instant.now())) {
            throw new IllegalStateException("Invalid or expired refresh token");
        }

        // Fetch admin info to populate all claims
        AdminDTO admin = adminAuthClient.getAdminByEmail(email);

        Map<String, Object> claims = new HashMap<>();
        claims.put("id", admin.getId());
        claims.put("name", admin.getName());
        claims.put("role", admin.getRole());
        claims.put("organizationId", admin.getOrganizationId());
        claims.put("organizationName", admin.getOrganizationName());

        return jwtUtil.generateToken(email, claims);
    }

    @org.springframework.transaction.annotation.Transactional
    public void logout(String email) {
        refreshTokenRepository.deleteByEmail(email);
    }

    @org.springframework.transaction.annotation.Transactional
    public Map<String, String> oauthLogin(String provider, String idToken) {
        // 1. Verify token
        String email;
        if ("google".equalsIgnoreCase(provider)) {
            email = oAuthVerifierService.verifyGoogleToken(idToken);
        } else if ("microsoft".equalsIgnoreCase(provider)) {
            email = oAuthVerifierService.verifyMicrosoftToken(idToken);
        } else {
            throw new IllegalArgumentException("Unsupported OAuth provider: " + provider);
        }

        // 2. Fetch admin by email — this will throw if admin does not exist (NO signup/account creation)
        AdminDTO admin = adminAuthClient.getAdminByEmail(email);
        if (!admin.isApproved()) {
            throw new RuntimeException("Admin not approved yet");
        }

        // 3. Issue access token and refresh token (identical to normal login)
        Map<String, Object> claims = new java.util.HashMap<>();
        claims.put("id", admin.getId());
        claims.put("name", admin.getName());
        claims.put("role", admin.getRole());
        claims.put("organizationId", admin.getOrganizationId());
        claims.put("organizationName", admin.getOrganizationName());

        String accessToken = jwtUtil.generateToken(admin.getEmail(), claims);
        String refreshToken = java.util.UUID.randomUUID().toString();

        com.lms.authservice.entity.RefreshToken rf = refreshTokenRepository.findByEmail(admin.getEmail())
                .orElse(new com.lms.authservice.entity.RefreshToken());
        rf.setEmail(admin.getEmail());
        rf.setToken(refreshToken);
        rf.setExpiryDate(java.time.Instant.now().plus(15, java.time.temporal.ChronoUnit.DAYS)); // 15 days
        refreshTokenRepository.save(rf);

        Map<String, String> tokens = new java.util.HashMap<>();
        tokens.put("token", accessToken);
        tokens.put("refreshToken", refreshToken);
        return tokens;
    }
}

