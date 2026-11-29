package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import com.lms.courseservice.dto.UserResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {

    @GetMapping("/api/users/organization/{organizationId}")
    List<UserResponseDTO> getUsersByOrganization(@PathVariable("organizationId") String organizationId);

    @GetMapping("/api/users/{userId}")
    UserResponseDTO getUserById(@PathVariable("userId") Long userId);
}
