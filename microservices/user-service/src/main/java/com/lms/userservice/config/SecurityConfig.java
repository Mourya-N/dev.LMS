package com.lms.userservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.SecurityFilterChain;

import javax.crypto.spec.SecretKeySpec;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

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
        grantedAuthoritiesConverter.setAuthorityPrefix("ROLE_");          // required by hasRole()
        grantedAuthoritiesConverter.setAuthoritiesClaimName("role");      // claim name in your JWT

        JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
        authenticationConverter.setJwtGrantedAuthoritiesConverter(grantedAuthoritiesConverter);
        return authenticationConverter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth

                        // PUBLIC routes
                        .requestMatchers("/api/users/request-otp",
                                "/api/users/{userId}",
                                "/api/users/verify-otp",
                                "/api/users/register",
                                "/api/users/login",
                                "/api/users/oauth-login",
                                "/api/users/refresh-token",
                                "/api/users/logout",
                                "/api/users/reset-password",
                                "/api/users/request-reset-otp",
                                "/api/users/request-reset-password",
                                "/api/users/request-reset-otp-email",
                                "/api/users/verify-reset-otp-email",
                                "/api/users/reset-password-email-otp",
                                "/api/users/reset-password-email",
                                "/api/users/organization/**",
                                "/api/users/email/**",
                                "/api/users/students",
                                "/actuator/health", "/actuator/health/**").permitAll()


                                .requestMatchers("/api/users/change-password",
                                        "/api/users/update-profile").authenticated()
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
