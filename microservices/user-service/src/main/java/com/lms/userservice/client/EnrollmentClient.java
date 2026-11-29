package com.lms.userservice.client;

import com.lms.userservice.config.FeignClientConfig;
import com.lms.userservice.dto.CourseDto;
import com.lms.userservice.dto.request.EnrollmentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "enrollment-service", configuration = FeignClientConfig.class, fallback = EnrollmentFallback.class)
public interface EnrollmentClient {

    @PostMapping("/api/enrollments/enroll")
    ResponseEntity<EnrollmentDto> enroll(
            @RequestParam("userId") Long userId,
            @RequestParam("courseId") String courseId
    );
}

