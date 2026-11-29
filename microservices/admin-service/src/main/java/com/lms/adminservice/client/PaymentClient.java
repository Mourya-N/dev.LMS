package com.lms.adminservice.client;

import com.lms.adminservice.config.FeignClientConfig;
import com.lms.adminservice.dto.response.PaymentDetailResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "payment-service", configuration = FeignClientConfig.class)
public interface PaymentClient {

    @GetMapping("/api/payments/all")
    List<PaymentDetailResponse> getAllPayments();
}
