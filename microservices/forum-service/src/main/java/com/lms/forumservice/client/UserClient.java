package com.lms.forumservice.client;

import com.lms.forumservice.config.FeignClientConfig;
import com.lms.forumservice.dto.request.UserResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.lang.module.Configuration;

@FeignClient(name = "user-service", configuration = FeignClientConfig.class)
public interface UserClient {
    @GetMapping("api/users/{userId}")
    UserResponse getUserById(@PathVariable("userId")Long id);
}
