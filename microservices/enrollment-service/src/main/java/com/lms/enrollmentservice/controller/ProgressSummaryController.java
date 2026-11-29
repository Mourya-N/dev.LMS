package com.lms.enrollmentservice.controller;

import com.lms.enrollmentservice.dto.CourseProgressSummaryDTO;
import com.lms.enrollmentservice.service.ProgressSummaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/progress-summary")
@RequiredArgsConstructor
public class ProgressSummaryController {

    private final ProgressSummaryService progressSummaryService;

    @GetMapping("/{userId}")
    public ResponseEntity<CourseProgressSummaryDTO> getProgressSummary(@PathVariable Long userId) {
        return ResponseEntity.ok(progressSummaryService.getUserCourseProgress(userId));
    }
}
