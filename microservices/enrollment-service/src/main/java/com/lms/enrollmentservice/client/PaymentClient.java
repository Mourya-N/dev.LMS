package com.lms.enrollmentservice.client;

import com.lms.enrollmentservice.config.FeignClientConfig;
import com.lms.enrollmentservice.dto.PaymentDetailResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "payment-service", configuration = FeignClientConfig.class)
public interface PaymentClient {
    @GetMapping("/api/payments/verify")
    String verifyPayment(@RequestParam Long userId, @RequestParam String courseId);

    @GetMapping("/api/payments/latest")
    PaymentDetailResponse getLatestCapturedPayment(@RequestParam Long userId, @RequestParam String courseId);
}
