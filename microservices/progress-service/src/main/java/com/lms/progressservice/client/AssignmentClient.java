package com.lms.progressservice.client;

import com.lms.progressservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

@FeignClient(name = "assignment-service", configuration = FeignClientConfig.class)
public interface AssignmentClient {

    @GetMapping("/api/assignments/course-status")
    ResponseEntity<Map<String, Map<String, Boolean>>> getAssignmentStatusByCourse(
            @RequestParam("studentId") String studentId,
            @RequestParam("courseId") String courseId);
}
