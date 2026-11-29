package com.lms.communityservice.client;

import com.lms.communityservice.config.FeignClientConfig;
import com.lms.communityservice.dto.EnrollmentResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "enrollment-service", configuration = FeignClientConfig.class)
public interface EnrollmentClient {

    @GetMapping("/api/enrollments/user/{userId}")
    List<EnrollmentResponse> getUserEnrollments(@PathVariable("userId") Long userId);

    @GetMapping("/api/enrollments/course/{courseId}")
    List<EnrollmentResponse> getCourseEnrollments(@PathVariable("courseId") String courseId);
}
