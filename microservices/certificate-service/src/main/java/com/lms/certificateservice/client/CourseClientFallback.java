package com.lms.certificateservice.client;

import com.lms.certificateservice.dto.CourseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class CourseClientFallback implements CourseClient {
    @Override
    public CourseDto getCourseById(String id) {
        log.info("✅ enter in course fallback");
        return new CourseDto(id, "java", "core java", null);
    }
}

