package com.lms.certificateservice.client;

import com.lms.certificateservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "exam-service", configuration = FeignClientConfig.class)
public interface ExamClient {

    @GetMapping("/api/exams/check-completion")
    ResponseEntity<Boolean> checkCompletion(
            @RequestParam("userId") Long userId,
            @RequestParam("courseId") String courseId
    );
}
