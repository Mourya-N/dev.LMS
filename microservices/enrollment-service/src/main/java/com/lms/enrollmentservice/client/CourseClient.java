package com.lms.enrollmentservice.client;


import com.lms.enrollmentservice.config.FeignClientConfig;
import com.lms.enrollmentservice.dto.CourseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;


@FeignClient(name = "course-service", configuration = FeignClientConfig.class)
public interface CourseClient {
    @GetMapping("/api/courses/{id}")
    CourseDto getCourseById(@PathVariable("id") String id);
}

