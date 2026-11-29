package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import com.lms.examservice.dto.EnrollmentResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "enrollment-service",configuration = FeignClientConfig.class)
public interface EnrollmentClient {

    @GetMapping("/api/enrollments/check-enrollment")
    Boolean isEnrolled(@RequestParam("userId") Long userId, @RequestParam("courseId") String courseId);

    @GetMapping("/api/enrollments/user/{userId}")
    List<EnrollmentResponseDTO> getUserEnrollments(@PathVariable("userId") Long userId);
}


