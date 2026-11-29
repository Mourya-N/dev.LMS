package com.lms.jobservice.client;

import com.lms.jobservice.dto.JobNotificationRequestDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "notification-service", path = "/api/notification")
public interface NotificationClient {

    @PostMapping("/route")
    void sendNotification(
        @RequestBody JobNotificationRequestDto request,
        @RequestHeader("X-Institute-Code") String instituteCode
    );
}
