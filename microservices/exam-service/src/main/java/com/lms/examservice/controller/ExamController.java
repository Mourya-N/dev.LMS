package com.lms.examservice.controller;

import com.lms.examservice.dto.ExamRequestDTO;
import com.lms.examservice.dto.ExamResponseDTO;
import com.lms.examservice.service.ExamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamResponseDTO> createExam(@RequestBody ExamRequestDTO dto) {
        return ResponseEntity.ok(examService.createExam(dto));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamResponseDTO> getExam(@PathVariable Long id) {
        return ResponseEntity.ok(examService.getExamById(id));
    }

    @GetMapping("/org/{id}")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<ExamResponseDTO>> getExamByOrg(@PathVariable String id) {
        return ResponseEntity.ok(examService.getExamByCreatedBy(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<ExamResponseDTO>> getAllExams() {
        return ResponseEntity.ok(examService.getAllExams());
    }

    @GetMapping("/available")
    public ResponseEntity<List<ExamResponseDTO>> getAvailableExams() {
        return ResponseEntity.ok(examService.getAvailableExams());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> deleteExam(@PathVariable Long id) {
        examService.deleteExam(id);
        return ResponseEntity.ok("Exam deleted successfully");
    }

    @GetMapping("/access/validate")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> validateAccess(@RequestParam Long examId, @RequestParam Long userId) {
        examService.validateExamAccess(examId, userId);
        return ResponseEntity.ok("Access granted");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ExamResponseDTO> updateExam( @PathVariable Long id, @RequestBody ExamRequestDTO examRequestDTO) {
        return ResponseEntity.ok(examService.updateExam(id, examRequestDTO));
    }


}
