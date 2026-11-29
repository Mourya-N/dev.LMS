package com.lms.authservice.client;

import com.lms.authservice.dto.AdminDTO;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

@Component
public class AdminAuthClient {

    private final RestTemplate restTemplate;

    //  Inject the @LoadBalanced RestTemplate from configuration
    public AdminAuthClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public AdminDTO authenticate(String email, String password) {
        String url = "http://admin-service/api/admins/internal/admins/authenticate" +
                "?email=" + email + "&password=" + password;

        try {
            return restTemplate.getForObject(url, AdminDTO.class);
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
                throw new RuntimeException("Invalid credentials");
            } else if (e.getStatusCode() == HttpStatus.FORBIDDEN) {
                throw new RuntimeException("Admin not approved");
            }
            throw e;
        }
    }

    public AdminDTO getAdminByEmail(String email) {
        String url = "http://admin-service/api/admins/internal/by-email/" + email;
        try {
            return restTemplate.getForObject(url, AdminDTO.class);
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                throw new RuntimeException("Admin not found");
            }
            throw e;
        }
    }
}
