package com.lms.certificateservice.controller;

import com.lms.certificateservice.dto.CertificateRequest;
import com.lms.certificateservice.dto.CertificateResponse;
import com.lms.certificateservice.model.Certificate;
import com.lms.certificateservice.service.CertificateService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@Slf4j
@RequestMapping("/api/certificates")
    public class CertificateController {

        @Autowired
        private CertificateService service;

        @PostMapping("/issue")
        @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'USER')")
        public ResponseEntity<CertificateResponse> generate(@RequestBody CertificateRequest request) {
            log.info("✅ userId "+request.getUserId());
            log.info("✅ course :"+request.getCourseId());
            log.info("✅ approvedByAdmin: "+request.isApprovedByAdmin());
            return ResponseEntity.ok(service.generateCertificate(request.getUserId(), request.getCourseId(), request.isApprovedByAdmin()));
        }
    @GetMapping("/view")
    public ResponseEntity<String> viewCertificate(@RequestParam String path) {
        try {
            String content = service.getCertificateViewContent(path);
            return ResponseEntity.ok(content);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error reading file: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}/course/{courseId}")
        public ResponseEntity<?> getCertificate(@PathVariable Long userId, @PathVariable String courseId) {
            return ResponseEntity.ok(service.getCertificate(userId, courseId));
        }

    @GetMapping("/user/{userId}/course/{courseId}/eligibility")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'USER')")
    public ResponseEntity<com.lms.certificateservice.dto.EligibilityResponse> getEligibility(@PathVariable Long userId, @PathVariable String courseId) {
        return ResponseEntity.ok(service.checkDetailedEligibility(userId, courseId));
    }

    @DeleteMapping("/user/{userId}/course/{courseId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> unissueCertificate(@PathVariable Long userId, @PathVariable String courseId) {
        service.unissueCertificate(userId, courseId);
        return ResponseEntity.ok("Certificate unissued successfully");
    }

        @GetMapping("/user/{userId}")
        public ResponseEntity<List<Certificate>> getByUser(@PathVariable Long userId) {
            return ResponseEntity.ok(service.getCertificatesByUser(userId));
        }

        @GetMapping("/course/{courseId}")
        public ResponseEntity<List<Certificate>> getByCourse(@PathVariable String courseId) {
            return ResponseEntity.ok(service.getCertificatesByCourse(courseId));
        }

        @GetMapping("/{id}")
        public ResponseEntity<Certificate> getById(@PathVariable String id) {
            return service.getCertificateById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        @GetMapping("/pending")
        public ResponseEntity<List<Certificate>> getPendingCertificates() {
            return ResponseEntity.ok(service.getPendingCertificates());
        }

        @PutMapping("/{id}/approve")
        public ResponseEntity<String> approve(@PathVariable String id) {
            return ResponseEntity.ok(service.approveCertificate(id));
        }

        @GetMapping("/{id}/download")
        public ResponseEntity<byte[]> downloadCertificate(@PathVariable String id) {
            try {
                byte[] pdfBytes = service.downloadCertificatePdf(id);
                String filename = "Certificate_" + id + ".pdf";
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                        .contentType(MediaType.APPLICATION_PDF)
                        .body(pdfBytes);
            } catch (Exception e) {
                log.error("Failed to generate PDF for certificate id={}: {}", id, e.getMessage());
                return ResponseEntity.status(500).body(null);
            }
        }

        @GetMapping("/test")
        public String test(){
            return "certificate service executing";
        }


    }
