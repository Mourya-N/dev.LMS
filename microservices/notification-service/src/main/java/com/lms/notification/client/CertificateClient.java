package com.lms.notification.client;

import com.lms.notification.dto.StudentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "certificate-service")
public interface CertificateClient {

    @GetMapping("/api/certificates/{certificateId}/owner")
    StudentDto getCertificateOwner(@PathVariable("certificateId") Long certificateId);

    @GetMapping("/api/certificates/{id}/download")
    byte[] downloadCertificate(@PathVariable("id") String id);
}
