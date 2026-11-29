package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import com.lms.examservice.dto.UserResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {

    @GetMapping("/api/users/{userId}")
    UserResponseDTO getUserById(@PathVariable("userId") Long userId);

    @PutMapping("/api/users/{userId}/xp")
    void updateUserXp(@PathVariable("userId") Long userId, @RequestParam("xp") Integer xp);
}
