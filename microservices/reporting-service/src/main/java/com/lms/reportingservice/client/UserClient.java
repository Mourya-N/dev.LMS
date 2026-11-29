package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.UserResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {

    @GetMapping("/api/users/{userId}")
    UserResponseDTO getUserById(@PathVariable("userId") Long userId);
}
