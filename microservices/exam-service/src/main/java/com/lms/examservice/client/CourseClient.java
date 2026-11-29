package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import com.lms.examservice.dto.CourseResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "course-service", configuration = FeignClientConfig.class)
public interface CourseClient {

    @GetMapping("/api/courses/org/{orgId}")
    List<CourseResponseDTO> getCoursesByOrg(@PathVariable("orgId") String orgId);

    @GetMapping("/api/courses/{id}")
    CourseResponseDTO getCourseById(@PathVariable("id") String id);
}
