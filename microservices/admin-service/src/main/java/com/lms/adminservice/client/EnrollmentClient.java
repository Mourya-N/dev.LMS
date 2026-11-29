package com.lms.adminservice.client;


import com.lms.adminservice.config.FeignClientConfig;
import com.lms.adminservice.dto.EnrollmentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@FeignClient(name = "enrollment-service", path = "/api/enrollments", configuration = FeignClientConfig.class)

public interface EnrollmentClient {

    @GetMapping("/{id}")
    EnrollmentDto getEnrollment(@PathVariable("id") Long id);

    @PostMapping("/enroll")
    EnrollmentDto enroll(@RequestParam("userId") Long userId, @RequestParam("courseId") String courseId);

    @DeleteMapping("/drop")
    String dropEnrollment(@RequestParam Long userId, @RequestParam Long courseId);

    @PutMapping("/{id}/approve")
    String approveEnrollment(@PathVariable("id") Long id);

    @GetMapping("/course/{courseId}")
    List<EnrollmentDto> getCourseEnrollments(@PathVariable("courseId") String courseId);
}

