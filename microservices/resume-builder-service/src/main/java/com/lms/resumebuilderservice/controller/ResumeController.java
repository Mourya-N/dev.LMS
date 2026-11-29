package com.lms.resumebuilderservice.controller;

import com.lms.resumebuilderservice.dto.ResumeDTO;
import com.lms.resumebuilderservice.dto.ResumeScoreDTO;
import com.lms.resumebuilderservice.model.Resume;
import com.lms.resumebuilderservice.service.PdfGenerationService;
import com.lms.resumebuilderservice.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;
    private final PdfGenerationService pdfGenerationService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ResumeDTO> createResume(@RequestBody ResumeDTO dto) {
        return ResponseEntity.ok(resumeService.createResume(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ResumeDTO> updateResume(@PathVariable String id, @RequestBody ResumeDTO dto) {
        return ResponseEntity.ok(resumeService.updateResume(id, dto));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<ResumeDTO>> getResumesByUser(@PathVariable String userId) {
        return ResponseEntity.ok(resumeService.getResumesByUser(userId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ResumeDTO> getResumeById(@PathVariable String id) {
        return ResponseEntity.ok(resumeService.getResumeById(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Void> deleteResume(@PathVariable String id) {
        resumeService.deleteResume(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable String id) {
        Resume resume = resumeService.getResumeEntity(id);
        byte[] pdfBytes = pdfGenerationService.generatePdf(resume);

        String filename = (resume.getTitle() != null ? resume.getTitle() : "resume")
                .replaceAll("[^a-zA-Z0-9._-]", "_") + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @PostMapping("/{id}/score")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ResumeScoreDTO> getResumeScore(
            @PathVariable String id,
            @RequestParam String jobRole,
            @RequestParam(required = false) String jobDescription) {
        return ResponseEntity.ok(resumeService.calculateScore(id, jobRole, jobDescription));
    }
}
