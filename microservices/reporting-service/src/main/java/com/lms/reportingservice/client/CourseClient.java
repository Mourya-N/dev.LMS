package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.CourseResponseDTO;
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
