package com.lms.assignmentservice.client;

import com.lms.assignmentservice.config.FeignClientConfig;
import com.lms.assignmentservice.dto.UserResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {

    @GetMapping("/api/users/{userId}")
    UserResponseDTO getUserById(@PathVariable("userId") Long userId);

    @org.springframework.web.bind.annotation.PutMapping("/api/users/{userId}/xp")
    void updateUserXp(@PathVariable("userId") Long userId, @org.springframework.web.bind.annotation.RequestParam("xp") Integer xp);
}
