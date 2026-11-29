//package com.lms.userservice.client;
//
//
//import com.lms.userservice.config.FeignClientConfig;
//import org.springframework.cloud.openfeign.FeignClient;
//import com.lms.userservice.dto.*;
//import org.springframework.web.bind.annotation.*;
//
//@FeignClient(name = "admin-service", configuration = FeignClientConfig.class)
//public interface AdminRegisterClient{
//    @PostMapping("/register")
//    StudentDTO registerStudent(@RequestBody RegisterRequest request, @RequestHeader("Authorization") String authorization);
//}
//
