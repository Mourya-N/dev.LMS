package com.lms.paymentservice.controller;

import com.lms.paymentservice.dto.PaymentRequest;
import com.lms.paymentservice.dto.PaymentVerificationRequest;
import com.lms.paymentservice.dto.ManualPaymentRequest;
import com.lms.paymentservice.dto.PaymentDetailResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import com.lms.paymentservice.exception.ResourceNotFoundException;
import com.lms.paymentservice.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private com.lms.paymentservice.repository.RazorpayConfigRepository razorpayConfigRepository;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<?> createOrder(@RequestBody PaymentRequest request) {
        return ResponseEntity.ok(paymentService.createOrder(request));
    }

    @GetMapping("/check-payment")
    public Boolean isPaymentDone(@RequestParam Long userId, @RequestParam Long examId) {
        return paymentService.isPaymentDone(userId, examId);
    }

    @GetMapping("/verify")
    public String verifyPayment(@RequestParam Long userId,
                                @RequestParam(required = false) String courseId,
                                @RequestParam(required = false) Long examId) {
        if (courseId != null) {
            return paymentService.verifyCoursePayment(userId, courseId);
        } else if (examId != null) {
            return paymentService.verifyExamPayment(userId, examId);
        } else {
            throw new ResourceNotFoundException("Either courseId or examId must be provided");
        }
    }

    @GetMapping("/order-info/{orderId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<?> getOrderInfo(@PathVariable String orderId) {
        return ResponseEntity.ok(paymentService.getOrderDetails(orderId));
    }

    @GetMapping("/retry-payment/{orderId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<?> retryPayment(@PathVariable String orderId,
                                          @RequestParam(defaultValue = "10") int maxAttempts,
                                          @RequestParam (defaultValue = "5000")long delayMillis) {
        return ResponseEntity.ok(paymentService.retryPayment(orderId, maxAttempts,delayMillis));
    }

    @PostMapping("/refresh")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ORG_ADMIN','USER')")
    public ResponseEntity<String> refreshOrder(@RequestParam String orderId) {
        String status = paymentService.refreshOrderAndReturnStatus(orderId);
        return ResponseEntity.ok(status);
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> getAllPayments() {
        String role = com.lms.paymentservice.util.SecurityUtils.getCurrentUserRole();
        String orgId = com.lms.paymentservice.util.SecurityUtils.getCurrentUserOrganizationId();
        return ResponseEntity.ok(paymentService.getAllPayments(role, orgId));
    }

    @PostMapping("/manual")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> createManualPayment(@RequestBody PaymentRequest request) {
        String orgId = com.lms.paymentservice.util.SecurityUtils.getCurrentUserOrganizationId();
        return ResponseEntity.ok(paymentService.createManualPayment(request, orgId));
    }

    @PutMapping("/{paymentId}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable Long paymentId, @RequestParam String status) {
        return ResponseEntity.ok(paymentService.updatePaymentStatus(paymentId, status));
    }

    @DeleteMapping("/{paymentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> deletePayment(@PathVariable Long paymentId) {
        paymentService.deletePayment(paymentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/config")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<?> getPaymentConfig() {
        String orgId = com.lms.paymentservice.util.SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            return ResponseEntity.badRequest().body("No organization ID found in security context");
        }
        return ResponseEntity.ok(razorpayConfigRepository.findById(orgId)
                .orElse(new com.lms.paymentservice.model.RazorpayConfig(orgId, "", "", "")));
    }

    @PostMapping("/config")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<?> savePaymentConfig(@RequestBody com.lms.paymentservice.model.RazorpayConfig config) {
        String orgId = com.lms.paymentservice.util.SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            return ResponseEntity.badRequest().body("No organization ID found in security context");
        }
        config.setOrganizationId(orgId);
        return ResponseEntity.ok(razorpayConfigRepository.save(config));
    }

    @DeleteMapping("/config")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<?> deletePaymentConfig() {
        String orgId = com.lms.paymentservice.util.SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            return ResponseEntity.badRequest().body("No organization ID found in security context");
        }
        if (razorpayConfigRepository.existsById(orgId)) {
            razorpayConfigRepository.deleteById(orgId);
        }
        return ResponseEntity.ok("Configuration deleted successfully");
    }

    @GetMapping("/key/{orgId}")
    public ResponseEntity<String> getOrganizationRazorpayKey(@PathVariable String orgId) {
        return ResponseEntity.ok(razorpayConfigRepository.findById(orgId)
                .map(com.lms.paymentservice.model.RazorpayConfig::getKeyId)
                .orElse(""));
    }
    @GetMapping("/latest")
    public ResponseEntity<com.lms.paymentservice.model.Payment> getLatestCapturedPayment(@RequestParam Long userId, @RequestParam String courseId) {
        return ResponseEntity.ok(paymentService.getLatestCapturedPayment(userId, courseId));
    }
}
