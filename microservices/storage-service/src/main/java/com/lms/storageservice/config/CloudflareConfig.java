package com.lms.storageservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.web.client.RestTemplate;

/**
 * Configuration for Cloudflare API integration
 * Handles Stream (video) + Images (image hosting)
 */
@Configuration
@ConfigurationProperties(prefix = "cloudflare")
public class CloudflareConfig {

    @Value("${cloudflare.account-id}")
    private String accountId;

    @Value("${cloudflare.api-token}")
    private String apiToken;

    private static final String CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/v4/accounts/";

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }

    public String getAccountId() {
        return accountId;
    }

    public String getApiToken() {
        return apiToken;
    }

    public String getStreamApiUrl() {
        return CLOUDFLARE_API_BASE + accountId + "/stream";
    }

    public String getImagesApiUrl() {
        return CLOUDFLARE_API_BASE + accountId + "/images/v1";
    }

    public String getAuthHeader() {
        return "Bearer " + apiToken;
    }
}
