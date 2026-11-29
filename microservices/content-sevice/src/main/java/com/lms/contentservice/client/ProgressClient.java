package com.lms.contentservice.client;

import com.lms.contentservice.config.FeignClientConfig;
import com.lms.contentservice.dto.ProgressRequest;
import com.lms.contentservice.dto.ProgressResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "progress-service",configuration = FeignClientConfig.class)
public interface ProgressClient {
    @PostMapping("/api/progress/update")
    ProgressResponse updateProgress(@RequestBody ProgressRequest request);
}

