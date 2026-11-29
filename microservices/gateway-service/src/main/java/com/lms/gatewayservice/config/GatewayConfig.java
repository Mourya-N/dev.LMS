package com.lms.gatewayservice.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {
        return builder.routes()

                .route("auth-service", r -> r.path("/api/auth/**")
                        .uri("lb://auth-service"))

                .route("admin-service", r -> r.path("/api/admins/**")
                        .uri("lb://admin-service"))

                .route("payment-service", r -> r.path("/api/payments/**")
                        .uri("lb://payment-service"))

                .route("certificate-service", r -> r.path("/api/certificates/**")
                        .uri("lb://certificate-service"))

                .route("enrollment-service", r -> r.path("/api/enrollments/**")
                        .uri("lb://enrollment-service"))
                .route("course-service", r -> r.path("/api/courses/**")
                        .uri("lb://course-service"))
                .route("progress-service", r -> r.path("/api/progress/**")
                        .uri("lb://progress-service"))
                .route("storage-service", r -> r.path("/api/storage/**","/api/sync/**")
                        .uri("lb://storage-service"))
                .route("resume-builder-service", r -> r.path("/api/resumes/**")
                        .uri("lb://resume-builder-service"))



                .build();
    }
}
