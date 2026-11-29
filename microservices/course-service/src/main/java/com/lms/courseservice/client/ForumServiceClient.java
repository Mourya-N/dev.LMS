package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@FeignClient(name = "forum-service", configuration = FeignClientConfig.class)
public interface ForumServiceClient {

    @PostMapping("/api/forum/courses/{sourceCourseId}/clone-reviews/{targetCourseId}")
    void cloneReviews(@PathVariable("sourceCourseId") String sourceCourseId,
                      @PathVariable("targetCourseId") String targetCourseId);
}
