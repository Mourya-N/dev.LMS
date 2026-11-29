package com.lms.adminservice.client;

import com.lms.adminservice.config.FeignClientConfig;
import com.lms.adminservice.dto.response.CourseResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "course-service", configuration = FeignClientConfig.class)
public interface CourseClient {

    @GetMapping("/api/courses/org/{orgId}")
    List<CourseResponseDTO> getByOrg(@PathVariable("orgId") String orgId);
}
