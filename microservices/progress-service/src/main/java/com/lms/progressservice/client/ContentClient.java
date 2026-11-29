package com.lms.progressservice.client;

import com.lms.progressservice.config.FeignClientConfig;
import com.lms.progressservice.dto.ContentResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "content-service", configuration = FeignClientConfig.class)
public interface ContentClient {

    @GetMapping("/api/contents/course/{courseId}")
    List<ContentResponseDto> getContentsByCourse(@PathVariable String courseId);
}


