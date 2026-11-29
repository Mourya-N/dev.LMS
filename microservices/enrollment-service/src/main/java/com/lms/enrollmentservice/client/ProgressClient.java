package com.lms.enrollmentservice.client;

import com.lms.enrollmentservice.config.FeignClientConfig;
import com.lms.enrollmentservice.dto.ProgressDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "progress-service", configuration = FeignClientConfig.class)
public interface ProgressClient {

    @GetMapping("/api/progress/{userId}/{courseId}")
    ProgressDTO getProgress(@PathVariable("userId") Long userId,
                            @PathVariable("courseId") String courseId);
}
