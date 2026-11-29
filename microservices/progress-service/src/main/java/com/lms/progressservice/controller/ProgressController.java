package com.lms.progressservice.controller;

import com.lms.progressservice.dto.ProgressDTO;
import com.lms.progressservice.dto.ProgressRequest;
import com.lms.progressservice.dto.ProgressResponse;
import com.lms.progressservice.dto.VideoProgressRequest;
//import com.lms.progressservice.mapper.ProgressMapper;
import com.lms.progressservice.model.Progress;
import com.lms.progressservice.model.VideoProgress;
import com.lms.progressservice.service.ProgressService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
@Slf4j
public class ProgressController {

    private final ProgressService progressService;

    @PostMapping("/update")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'USER')")
    public ResponseEntity<ProgressResponse> updateProgress(@RequestBody ProgressRequest progressRequest) {
        log.info("entered");
        ProgressResponse response = progressService.updateProgress(progressRequest.getUserId(), progressRequest.getCourseId(), progressRequest.getContentId(), true);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/user/{userId}/course/{courseId}")
    public ResponseEntity<List<Progress>> getAllProgress(@PathVariable Long userId, @PathVariable String courseId) {
        return ResponseEntity.ok(progressService.getUserCourseProgress(userId, courseId));
    }

    @GetMapping("/getCertificate")
    public ResponseEntity<?> getCertificate(@RequestParam Long userId, @RequestParam String courseId) {
        return ResponseEntity.ok(progressService.getCertificateIfEligible(userId, courseId));
    }


    @GetMapping("/test")
    public ResponseEntity<String> test(){
        return ResponseEntity.ok("executing");
    }

        @GetMapping("/{userId}/{courseId}")
        public ResponseEntity<ProgressDTO> getProgress(@PathVariable Long userId,
                                                       @PathVariable String courseId) {
            return ResponseEntity.ok(progressService.getProgress(userId, courseId));
        }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUserCourseProgress(@PathVariable Long userId) {
        return ResponseEntity.ok(progressService.getUserCourseProgress(userId));
    }

    @PostMapping("/video")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'USER')")
    public ResponseEntity<VideoProgress> updateVideoProgress(@RequestBody VideoProgressRequest request) {
        return ResponseEntity.ok(progressService.updateVideoProgress(request));
    }

    @GetMapping("/video/status")
    public ResponseEntity<Boolean> isVideoCompleted(
            @RequestParam Long userId,
            @RequestParam String contentId) {
        return ResponseEntity.ok(progressService.isVideoCompleted(userId, contentId));
    }

    @GetMapping("/video/course-status")
    public ResponseEntity<List<VideoProgress>> getVideoProgressByCourse(
            @RequestParam Long userId,
            @RequestParam String courseId) {
        return ResponseEntity.ok(progressService.getVideoProgressByCourse(userId, courseId));
    }

}
