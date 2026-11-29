package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.ProgressDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.Map;

@FeignClient(name = "progress-service", configuration = FeignClientConfig.class)
public interface ProgressClient {

    @GetMapping("/api/progress/{userId}/{courseId}")
    ProgressDTO getProgress(@PathVariable("userId") Long userId, @PathVariable("courseId") String courseId);

    @GetMapping("/api/progress/{userId}")
    Map<String, Object> getUserCourseProgress(@PathVariable("userId") Long userId);
}
