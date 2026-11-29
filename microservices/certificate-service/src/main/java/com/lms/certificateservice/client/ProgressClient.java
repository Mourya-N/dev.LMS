package com.lms.certificateservice.client;

import com.lms.certificateservice.config.FeignClientConfig;
import com.lms.certificateservice.dto.ProgressDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "progress-service", configuration = FeignClientConfig.class)
public interface ProgressClient {

    @GetMapping("/api/progress/{userId}/{courseId}")
    ResponseEntity<ProgressDto> getProgress(
            @PathVariable("userId") Long userId,
            @PathVariable("courseId") String courseId
    );
}
