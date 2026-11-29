package com.lms.certificateservice.client;

import com.lms.certificateservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "assignment-service", configuration = FeignClientConfig.class)
public interface AssignmentClient {

    @GetMapping("/api/assignments/check-completion")
    ResponseEntity<Boolean> checkCompletion(
            @RequestParam("studentId") String studentId,
            @RequestParam("courseId") String courseId
    );
}
