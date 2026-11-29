package com.lms.examservice.controller;

import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.dto.QuestionResponseDTO;
import com.lms.examservice.enums.QuestionType;
import com.lms.examservice.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @PostMapping("/questions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<QuestionResponseDTO> createQuestion(@RequestBody QuestionRequestDTO request) {
        return ResponseEntity.ok(questionService.createQuestion(request));
    }

    @PostMapping("/questions/bulk")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<QuestionResponseDTO>> createQuestionsBulk(@RequestBody List<QuestionRequestDTO> requests) {
        return ResponseEntity.ok(questionService.createQuestions(requests));
    }

    @GetMapping("/questions/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<QuestionResponseDTO> getQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getQuestionById(id));
    }

    @GetMapping("/questions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<QuestionResponseDTO>> getAllQuestions(
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long questionBankId
    ) {
        return ResponseEntity.ok(questionService.getAllQuestions(topic, difficulty, type, questionBankId));
    }

    @GetMapping("/questions/type/{type}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<List<QuestionResponseDTO>> getByType(@PathVariable String type) {
        QuestionType qt = QuestionType.valueOf(type.toUpperCase());
        return ResponseEntity.ok(questionService.getQuestionsByType(qt));
    }

    @DeleteMapping("/questions/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok("Deleted successfully");
    }

    @PutMapping("/questions/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<QuestionResponseDTO> updateQuestion( @PathVariable Long id, @RequestBody QuestionRequestDTO dto) {
        return ResponseEntity.ok(questionService.updateQuestion(id, dto));
    }

    @PutMapping("/questions/bulk-allot-marks")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Void> bulkAllotMarks(@RequestParam Long questionBankId, @RequestParam Integer marks) {
        questionService.bulkAllotMarks(questionBankId, marks);
        return ResponseEntity.ok().build();
    }

    @PostMapping(value = "/questions/bulk-upload-file", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<QuestionResponseDTO>> bulkUploadFile(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(value = "questionBankId", required = false) Long questionBankId) {
        return ResponseEntity.ok(questionService.bulkUploadFile(file, questionBankId));
    }
}
