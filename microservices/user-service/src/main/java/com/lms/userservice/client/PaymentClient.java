package com.lms.userservice.client;


import com.lms.userservice.config.FeignClientConfig;
import com.lms.userservice.dto.request.PaymentRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "payment-service", configuration = FeignClientConfig.class)
public interface PaymentClient {

    @PostMapping("/api/payments/create")
    String createOrder(@RequestBody PaymentRequest paymentRequest);
}
