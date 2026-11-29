package com.lms.examservice.controller;

import com.lms.examservice.dto.QuestionBankRequestDTO;
import com.lms.examservice.dto.QuestionBankResponseDTO;
import com.lms.examservice.service.QuestionBankService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams/question-banks")
@RequiredArgsConstructor
public class QuestionBankController {

    private final QuestionBankService questionBankService;
    private final com.lms.examservice.client.CourseClient courseClient;
    private final com.lms.examservice.repository.QuestionBankRepository questionBankRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<QuestionBankResponseDTO> createQuestionBank(@RequestBody QuestionBankRequestDTO request) {
        return ResponseEntity.ok(questionBankService.createQuestionBank(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<QuestionBankResponseDTO>> getAllQuestionBanks(
            @RequestParam(required = false) java.util.List<String> courseIds,
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) String type) {
        if (courseIds == null || courseIds.isEmpty()) {
            if (courseId != null && !courseId.trim().isEmpty()) {
                courseIds = java.util.List.of(courseId);
            }
        }
        return ResponseEntity.ok(questionBankService.getAllQuestionBanks(courseIds, type));
    }

    @GetMapping("/courses")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<com.lms.examservice.dto.CourseResponseDTO>> getCourses() {
        String orgId = com.lms.examservice.util.SecurityUtils.getCurrentUserOrganizationId();
        List<String> activeCourseIds;
        if (orgId == null || com.lms.examservice.util.SecurityUtils.isSuperAdmin()) {
            activeCourseIds = questionBankRepository.findCourseIdsWithQuestions();
        } else {
            activeCourseIds = questionBankRepository.findCourseIdsWithQuestionsByOrganizationId(orgId);
        }

        if (orgId == null) {
            orgId = "10";
        }
        List<com.lms.examservice.dto.CourseResponseDTO> allCourses = courseClient.getCoursesByOrg(orgId);
        if (allCourses == null || allCourses.isEmpty()) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }

        List<com.lms.examservice.dto.CourseResponseDTO> filtered = allCourses.stream()
                .filter(c -> c != null && c.getId() != null && activeCourseIds.contains(c.getId()))
                .collect(java.util.stream.Collectors.toList());

        return ResponseEntity.ok(filtered);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'USER')")
    public ResponseEntity<QuestionBankResponseDTO> getQuestionBankById(@PathVariable Long id) {
        return ResponseEntity.ok(questionBankService.getQuestionBankById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<QuestionBankResponseDTO> updateQuestionBank(@PathVariable Long id, @RequestBody QuestionBankRequestDTO request) {
        return ResponseEntity.ok(questionBankService.updateQuestionBank(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> deleteQuestionBank(@PathVariable Long id) {
        questionBankService.deleteQuestionBank(id);
        return ResponseEntity.ok("Question bank deleted successfully");
    }
}
