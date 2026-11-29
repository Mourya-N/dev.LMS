package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import com.lms.courseservice.dto.EnrollmentDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "enrollment-service", configuration = FeignClientConfig.class)
public interface EnrollmentServiceClient {

    @GetMapping("/api/enrollments/course/{courseId}")
    List<EnrollmentDTO> getCourseEnrollments(@PathVariable("courseId") String courseId);

    @DeleteMapping("/api/enrollments/drop")
    String dropEnrollment(@RequestParam("userId") Long userId,
                          @RequestParam("courseId") String courseId);

    @GetMapping("/api/enrollments/check-enrollment")
    Boolean isEnrolled(@RequestParam("userId") Long userId,
                       @RequestParam("courseId") String courseId);
}
