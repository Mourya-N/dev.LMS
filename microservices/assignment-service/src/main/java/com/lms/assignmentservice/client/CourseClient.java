package com.lms.assignmentservice.client;

import com.lms.assignmentservice.config.FeignClientConfig;
import com.lms.assignmentservice.dto.CourseResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "course-service", configuration = FeignClientConfig.class)
public interface CourseClient {

    @GetMapping("/api/courses/{id}")
    CourseResponseDTO getCourseById(@PathVariable("id") String id);

    @GetMapping("/api/courses/org/{orgId}")
    List<CourseResponseDTO> getByOrg(@PathVariable("orgId") String orgId);
}
