package com.lms.certificateservice.client;


import com.lms.certificateservice.config.FeignClientConfig;
import com.lms.certificateservice.dto.CourseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "course-service",fallback = CourseClientFallback.class, configuration = FeignClientConfig.class)
public interface CourseClient {

    @GetMapping("/api/courses/{id}")
    CourseDto getCourseById(@PathVariable("id") String Id);
}

