package com.lms.communityservice.client;

import com.lms.communityservice.config.FeignClientConfig;
import com.lms.communityservice.dto.UserResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {
    @GetMapping("/api/users/{userId}")
    UserResponse getUserById(@PathVariable("userId") Long id);

    @GetMapping("/api/users/organization/{organizationId}")
    java.util.List<UserResponse> getUsersByOrganization(@PathVariable("organizationId") String organizationId);
}
