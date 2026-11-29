package com.lms.contentservice.controller;

import com.lms.contentservice.dto.ReorderSectionsDTO;
import com.lms.contentservice.dto.SectionRequestDTO;
import com.lms.contentservice.dto.SectionResponseDTO;
import com.lms.contentservice.dto.SectionWithContentsDTO;
import com.lms.contentservice.service.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sections")
@RequiredArgsConstructor
public class SectionController {

    private final SectionService sectionService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<SectionResponseDTO> createSection(@RequestBody SectionRequestDTO dto) {
        return ResponseEntity.ok(sectionService.createSection(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<SectionResponseDTO> updateSection(
            @PathVariable String id,
            @RequestBody SectionRequestDTO dto) {
        return ResponseEntity.ok(sectionService.updateSection(id, dto));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<SectionResponseDTO>> getSectionsByCourse(
            @PathVariable String courseId,
            @RequestParam(defaultValue = "false") boolean onlyPublished) {
        return ResponseEntity.ok(sectionService.getSectionsByCourse(courseId, onlyPublished));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<SectionResponseDTO> getSectionById(@PathVariable String id) {
        return ResponseEntity.ok(sectionService.getSectionById(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteSection(@PathVariable String id) {
        sectionService.deleteSection(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<SectionResponseDTO> publishSection(@PathVariable String id) {
        return ResponseEntity.ok(sectionService.publishSection(id));
    }

    @PutMapping("/{id}/unpublish")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<SectionResponseDTO> unpublishSection(@PathVariable String id) {
        return ResponseEntity.ok(sectionService.unpublishSection(id));
    }

    @GetMapping("/course/{courseId}/grouped")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<SectionWithContentsDTO>> getContentsGroupedBySection(@PathVariable String courseId) {
        List<SectionWithContentsDTO> response = sectionService.getContentsGroupedBySections(courseId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/course/{courseId}/reorder")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<SectionResponseDTO>> reorderSections(
            @PathVariable String courseId,
            @RequestBody ReorderSectionsDTO dto) {
        return ResponseEntity.ok(sectionService.reorderSections(courseId, dto));
    }

}
