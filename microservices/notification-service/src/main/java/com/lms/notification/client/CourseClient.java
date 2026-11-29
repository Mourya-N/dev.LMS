package com.lms.notification.client;

import com.lms.notification.dto.CourseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "course-service")
public interface CourseClient {

    @GetMapping("/api/courses/{courseId}")
    CourseDto getCourse(@PathVariable("courseId") String courseId);
}
