package com.lms.adminservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import java.nio.charset.StandardCharsets;
import javax.crypto.spec.SecretKeySpec;
import javax.crypto.SecretKey;

@Configuration
public class SecurityConfig {

    @Value("${jwt.secret:myverysecuresecretmyverysecuresecret!!123456}")
    private String secret;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter grantedAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();
        grantedAuthoritiesConverter.setAuthorityPrefix("ROLE_");
        grantedAuthoritiesConverter.setAuthoritiesClaimName("role");

        JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
        authenticationConverter.setJwtGrantedAuthoritiesConverter(grantedAuthoritiesConverter);
        return authenticationConverter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth

                        //  Public & Internal endpoints
                        .requestMatchers("/api/admins/internal/**",
                                "/api/orgs/{email}",
                                "/api/orgs/register",
                                "/api/orgs/exists-by-phoneNumber/{phoneNumber}",
                                "/api/orgs/by-phoneNumber/{phoneNumber}/password",
                                "/api/organizations/{id}/logo",
                                "/api/admins/request-reset-password",
                                "/api/admins/reset-password-email",
                                "/actuator/health",
                                "/actuator/health/**")
                        .permitAll()

                        //  Allow ORG_ADMIN and SUPER_ADMIN to manage organization logo
                        .requestMatchers(
                                "/api/organizations/{id}/logo/url",
                                "/api/organizations/{id}/logo/upload"
                        ).hasAnyRole("SUPER_ADMIN", "ORG_ADMIN")

                        //  All protected admin routes (grouped)
                        .requestMatchers(
                                "/api/admins",                 // GET all
                                "/api/admins/register",
                                "/api/admins/rejected",                 // GET rejected
                                "/api/admins/search",                   // GET search
                                "/api/admins/*/approve",                // PATCH approve
                                "/api/admins/*/reject",                 // PATCH reject
                                "/api/admins/*",                        // DELETE or GET by id (if used)
                                "/api/admins/register/bulk",            // POST bulk
                                "/api/organizations/**"
                        ).hasRole("SUPER_ADMIN")

                        //  Anything else must be authenticated
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt
                                .jwtAuthenticationConverter(jwtAuthenticationConverter())
                        )
                );

        return http.build();
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        SecretKey key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        return NimbusJwtDecoder.withSecretKey(key).build();
    }
}
