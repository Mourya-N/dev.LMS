package com.lms.userservice.client;

import com.lms.userservice.dto.DeviceCheckRequest;
import com.lms.userservice.dto.DeviceCheckResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "device-management-service")
public interface DeviceClient {

    @PostMapping("/api/devices/check")
    DeviceCheckResponse checkDevice(@RequestBody DeviceCheckRequest request);

    @PostMapping("/api/devices/logout")
    void logoutDevice(@RequestParam("userId") Long userId);
}
