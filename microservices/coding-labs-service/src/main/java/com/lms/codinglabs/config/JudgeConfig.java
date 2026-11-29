package com.lms.codinglabs.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class JudgeConfig {

    @Value("${judge0.base-url}")
    private String baseUrl;

    @Value("${judge0.api-key:}")
    private String apiKey;

    /**
     * Builds the Judge0 WebClient.
     *
     * RapidAPI headers are injected only when the configured base URL contains
     * "rapidapi.com". Local/k8s Judge0 deployments don't need these headers
     * and may reject them, so we skip them entirely for self-hosted instances.
     */
    @Bean
    public WebClient judgeWebClient() {
        WebClient.Builder builder = WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json");

        // Only add RapidAPI auth headers when using the hosted cloud API
        if (baseUrl != null && baseUrl.contains("rapidapi.com")) {
            builder.defaultHeader("X-RapidAPI-Key", apiKey)
                   .defaultHeader("X-RapidAPI-Host", "judge0-ce.p.rapidapi.com");
        }

        return builder.build();
    }
}
