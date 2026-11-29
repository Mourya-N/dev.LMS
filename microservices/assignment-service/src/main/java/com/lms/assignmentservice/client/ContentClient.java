package com.lms.assignmentservice.client;

import com.lms.assignmentservice.config.FeignClientConfig;
import com.lms.assignmentservice.dto.ContentResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "content-service", configuration = FeignClientConfig.class)
public interface ContentClient {

    @GetMapping("/api/contents/course/{courseId}")
    List<ContentResponseDTO> getContentsByCourse(@PathVariable("courseId") String courseId);
}
