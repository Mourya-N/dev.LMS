package com.lms.userservice.client;


import com.lms.userservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import com.lms.userservice.dto.StudentDTO;
import com.lms.userservice.dto.RegisterRequest;
import org.springframework.web.bind.annotation.*;


@FeignClient(name = "admin-service", configuration = FeignClientConfig.class)
public interface StudentClient {

    @PostMapping("/api/orgs/register")
    StudentDTO registerStudent(@RequestBody RegisterRequest request,
                               @RequestHeader("Authorization") String authorization);


}
