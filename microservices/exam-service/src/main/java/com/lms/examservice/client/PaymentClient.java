package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "payment-service",configuration = FeignClientConfig.class)
public interface PaymentClient {

    @GetMapping("/api/payments/check-payment")
    Boolean isPaymentDone(@RequestParam("userId") Long userId,@RequestParam("examId") Long examId);
}

