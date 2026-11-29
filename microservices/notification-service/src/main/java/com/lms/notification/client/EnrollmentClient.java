package com.lms.notification.client;

import com.lms.notification.dto.EnrollmentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "enrollment-service")
public interface EnrollmentClient {

    /**
     * Returns all enrollments for a course.
     * Endpoint exists in enrollment-service: GET /api/enrollments/course/{courseId}
     */
    @GetMapping("/api/enrollments/course/{courseId}")
    List<EnrollmentDto> getCourseEnrollments(@PathVariable("courseId") String courseId);
}
