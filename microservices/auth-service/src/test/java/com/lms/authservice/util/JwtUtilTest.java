package com.lms.authservice.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private final String secret = "myverysecuresecretmyverysecuresecret!!123456";

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        // Inject fields dynamically to test JwtUtil standalone
        ReflectionTestUtils.setField(jwtUtil, "secret", secret);
        ReflectionTestUtils.setField(jwtUtil, "expirationMs", 1800000L); // 30 minutes
    }

    @Test
    void testTokenGenerationAndExpiration() {
        String subject = "testuser";
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", 12345L);
        claims.put("role", "ROLE_STUDENT");

        long currentTime = System.currentTimeMillis();
        String token = jwtUtil.generateToken(subject, claims);

        assertNotNull(token);
        assertTrue(jwtUtil.validateToken(token));

        // Manually parse token to check expiration date
        Claims parsedClaims = Jwts.parserBuilder()
                .setSigningKey(secret.getBytes(StandardCharsets.UTF_8))
                .build()
                .parseClaimsJws(token)
                .getBody();

        assertEquals(subject, parsedClaims.getSubject());
        assertEquals(12345, ((Number) parsedClaims.get("userId")).longValue());

        Date expiration = parsedClaims.getExpiration();
        assertNotNull(expiration);

        // Expiration should be 30 minutes (1,800,000 ms) from creation time
        long expectedExpirationTime = currentTime + 1800000L;
        
        // Check expiration within a small delta (e.g., 5 seconds) to account for execution time
        long actualExpirationTime = expiration.getTime();
        long diff = Math.abs(expectedExpirationTime - actualExpirationTime);
        
        assertTrue(diff < 5000, "Expiration time diff was " + diff + "ms, expected around 1800000ms from current time");
        
        // Confirm it translates to exactly 30 minutes
        long durationMs = actualExpirationTime - parsedClaims.getIssuedAt().getTime();
        assertEquals(1800000L, durationMs, "Token lifetime should be exactly 30 minutes (1,800,000ms)");
    }
}
