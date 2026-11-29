package com.lms.communityservice.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret; // 48+ chars = 384 bits
    private final long expirationMs = 86400000; // 1 day

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String subject,String organizationId,String role) {
        return Jwts.builder()
                .setSubject(subject)
                .claim("organizationId",organizationId)
                .claim("role",role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    private Claims getAllClaims(String token) {
        String cleanToken = token.replace("Bearer ", "").replace("Bearer", "").trim();
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(cleanToken)
                .getBody();
    }

    public String extractUserId(String token) {
        Claims claims = getAllClaims(token);
        Object userIdObj = claims.get("userId");
        if (userIdObj == null) {
            userIdObj = claims.get("id");
        }
        if (userIdObj == null) {
            userIdObj = claims.getSubject();
        }
        return String.valueOf(userIdObj);
    }

    public String extractOrgId(String token) {
        Object orgId = getAllClaims(token).get("organizationId");
        return orgId != null ? String.valueOf(orgId) : null;
    }

    public String extractRole(String token) {
        Object role = getAllClaims(token).get("role");
        return role != null ? String.valueOf(role) : null;
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }
    }



