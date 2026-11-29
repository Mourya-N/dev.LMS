package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import com.lms.courseservice.dto.InAppNotificationRequestDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "notification-service", configuration = FeignClientConfig.class)
public interface NotificationClient {

    @PostMapping("/notifications")
    void createNotifications(@RequestBody InAppNotificationRequestDTO request);
}
