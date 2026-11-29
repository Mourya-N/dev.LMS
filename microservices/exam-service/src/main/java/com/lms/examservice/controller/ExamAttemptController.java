package com.lms.examservice.controller;

import com.lms.examservice.dto.*;
import com.lms.examservice.service.ExamAttemptService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/exams/")
@RequiredArgsConstructor

public class ExamAttemptController {

    private final ExamAttemptService examAttemptService;

    //  Submit an Exam Attempt
    @PostMapping("/submit")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamAttemptResponseDTO> submitAttempt(@RequestBody ExamAttemptRequestDTO request) {
        ExamAttemptResponseDTO response = examAttemptService.submitAttempt(request);
        return ResponseEntity.ok(response);
    }

    //  Get all attempts by a user for a given exam
    @GetMapping("/by-user")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<ExamResultResponseDTO>> getAttemptsByUser(
            @RequestParam Long examId,
            @RequestParam Long userId) {
        return ResponseEntity.ok(examAttemptService.getAttemptsByUser(examId, userId));
    }

    //  Get a specific attempt result
    @GetMapping("/attempts/{attemptId}")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamAttemptResponseDTO> getAttempt(@PathVariable Long attemptId) {
        return ResponseEntity.ok(examAttemptService.getAttemptById(attemptId));
    }

    //  Summary result view
    @GetMapping("/{attemptId}/result")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamResultResponseDTO> getResult(@PathVariable Long attemptId) {
        return ResponseEntity.ok(examAttemptService.getResultByAttemptId(attemptId));
    }

    @PutMapping("/attempts/{attemptId}/question-review")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Void> overrideEvaluation(
            @PathVariable Long attemptId,
            @RequestBody InstructorReviewDTO reviewDTO
    ) {
        examAttemptService.overrideQuestionMarks(attemptId, reviewDTO);
        return ResponseEntity.ok().build();
    }

        @GetMapping("/result/{userId}")
        @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
        public ResponseEntity<List<ExamResultDTO>> getUserExamResults(@PathVariable Long userId) {
            return ResponseEntity.ok(examAttemptService.getUserExamResults(userId));
        }

    @GetMapping("/exam/{examId}/results")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<ExamResultReportDTO>> getResultsByExam(@PathVariable Long examId) {
        return ResponseEntity.ok(examAttemptService.getResultsByExam(examId));
    }

    @GetMapping("/check-completion")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Boolean> checkCompletion(
            @RequestParam("userId") Long userId,
            @RequestParam("courseId") String courseId) {
        return ResponseEntity.ok(examAttemptService.isExamsCleared(userId, courseId));
    }
}
