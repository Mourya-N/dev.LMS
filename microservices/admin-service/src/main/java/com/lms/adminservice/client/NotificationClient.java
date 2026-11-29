package com.lms.adminservice.client;

import com.lms.adminservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.Map;

@FeignClient(name = "notification-service", configuration = FeignClientConfig.class)
public interface NotificationClient {

    @PostMapping("/api/notification/route")
    ResponseEntity<String> routeNotification(
            @RequestBody Map<String, Object> dto,
            @RequestHeader("X-Institute-Code") String instituteCode
    );
}
