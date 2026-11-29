package com.lms.progressservice.client;

import com.lms.progressservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@FeignClient(name = "certificate-service", configuration = FeignClientConfig.class)
public interface CertificateClient {
    @GetMapping("/api/certificates/user/{userId}/course/{courseId}")
    ResponseEntity<?> getCertificate(@PathVariable Long userId, @PathVariable String courseId);
}

