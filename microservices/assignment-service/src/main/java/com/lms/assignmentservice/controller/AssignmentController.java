package com.lms.assignmentservice.controller;

import com.lms.assignmentservice.dto.AssignmentQuestionDTO;
import com.lms.assignmentservice.dto.AssignmentResultDTO;
import com.lms.assignmentservice.dto.AssignmentSubmitDTO;
import com.lms.assignmentservice.dto.AssignmentAttemptResponseDTO;
import com.lms.assignmentservice.service.AssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @GetMapping("/question-bank-ids")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<Long>> getAssignmentQuestionBankIds() {
        return ResponseEntity.ok(assignmentService.getAssignmentQuestionBankIds());
    }

    // ADMIN ENDPOINTS
    @PostMapping("/questions/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentQuestionDTO>> saveQuestions(
            @PathVariable String contentId,
            @RequestBody List<AssignmentQuestionDTO> questions) {
        return ResponseEntity.ok(assignmentService.saveQuestions(contentId, questions));
    }

    @GetMapping("/questions/admin/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentQuestionDTO>> getQuestionsForAdmin(@PathVariable String contentId) {
        return ResponseEntity.ok(assignmentService.getQuestionsByContentId(contentId, false));
    }

    @PutMapping("/publish/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> publishAssignments(@PathVariable String contentId) {
        assignmentService.publishAssignments(contentId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/contents")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteAssignments(@RequestParam List<String> contentIds) {
        assignmentService.deleteAssignmentsByContentIds(contentIds);
        return ResponseEntity.noContent().build();
    }

    // STUDENT ENDPOINTS
    @GetMapping("/questions/student/{contentId}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentQuestionDTO>> getQuestionsForStudent(@PathVariable String contentId) {
        return ResponseEntity.ok(assignmentService.getQuestionsByContentId(contentId, true));
    }

    @PostMapping("/submit")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<AssignmentResultDTO> submitAssignment(@RequestBody AssignmentSubmitDTO submitDTO) {
        return ResponseEntity.ok(assignmentService.submitAssignment(submitDTO));
    }

    @GetMapping("/attempts/content/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentAttemptResponseDTO>> getAttemptsByContentId(@PathVariable String contentId) {
        return ResponseEntity.ok(assignmentService.getAttemptsByContentId(contentId));
    }

    @GetMapping("/questions/by-contents")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentQuestionDTO>> getQuestionsByContentIds(@RequestParam List<String> contentIds) {
        return ResponseEntity.ok(assignmentService.getQuestionsByContentIds(contentIds));
    }

    @GetMapping("/check-completion")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Boolean> checkCompletion(
            @RequestParam("studentId") String studentId,
            @RequestParam("courseId") String courseId) {
        return ResponseEntity.ok(assignmentService.isAssignmentsAndTasksCompleted(studentId, courseId));
    }

    @GetMapping("/course-status")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<java.util.Map<String, java.util.Map<String, Boolean>>> getAssignmentStatusByCourse(
            @RequestParam("studentId") String studentId,
            @RequestParam("courseId") String courseId) {
        return ResponseEntity.ok(assignmentService.getAssignmentStatusByCourse(studentId, courseId));
    }
}
