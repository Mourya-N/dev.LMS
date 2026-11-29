package com.lms.notification.service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@Service
public class AzureTokenService {

    @Value("${azure.tenant-id:}")
    private String TENANT_ID;

    @Value("${azure.client-id:}")
    private String CLIENT_ID;

    @Value("${azure.client-secret:}")
    private String CLIENT_SECRET;


    public String getAccessToken() {

        if (TENANT_ID == null || TENANT_ID.trim().isEmpty()) {
            throw new RuntimeException("Azure Tenant ID is missing! Check AZURE_TENANT_ID environment variable.");
        }
        if (CLIENT_ID == null || CLIENT_ID.trim().isEmpty()) {
            throw new RuntimeException("Azure Client ID is missing! Check AZURE_CLIENT_ID environment variable.");
        }
        if (CLIENT_SECRET == null || CLIENT_SECRET.trim().isEmpty()) {
            throw new RuntimeException("Azure Client Secret is missing! Check AZURE_CLIENT_SECRET environment variable.");
        }

        String tenantId = TENANT_ID.trim();
        String clientId = CLIENT_ID.trim();
        String clientSecret = CLIENT_SECRET.trim();

        String url = "https://login.microsoftonline.com/" + tenantId + "/oauth2/v2.0/token";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("client_id", clientId);
        body.add("client_secret", clientSecret);
        body.add("scope", "https://graph.microsoft.com/.default");
        body.add("grant_type", "client_credentials");

        HttpEntity<MultiValueMap<String, String>> request =
                new HttpEntity<>(body, headers);

        ResponseEntity<Map> response =
                restTemplate.exchange(url, HttpMethod.POST, request, Map.class);

        System.out.println("Response: " + response.getBody());

        return (String) response.getBody().get("access_token");
    }
}
