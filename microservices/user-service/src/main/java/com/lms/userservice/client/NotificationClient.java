package com.lms.userservice.client;

import com.lms.userservice.dto.NotificationRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

// No changes needed — clean Feign interface.
// NOTE: consider adding a fallback/fallbackFactory for resilience if notification-service is down.
@FeignClient(name = "notification-service")
public interface NotificationClient {

    @PostMapping("/api/notification/send-otp")
    void sendSms(@RequestBody NotificationRequest request);
}
