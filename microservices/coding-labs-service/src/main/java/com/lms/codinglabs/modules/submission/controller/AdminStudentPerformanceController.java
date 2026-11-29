package com.lms.codinglabs.modules.submission.controller;

import com.lms.codinglabs.modules.submission.dto.StudentDetailsDTO;
import com.lms.codinglabs.modules.submission.dto.StudentPerformanceListResponse;
import com.lms.codinglabs.modules.submission.service.SubmissionService;
import com.lms.codinglabs.shared.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/coding-labs/students")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasAnyRole('ORG_ADMIN','SUPER_ADMIN')")
public class AdminStudentPerformanceController {

    private final SubmissionService submissionService;

    /**
     * GET /api/admin/coding-labs/students
     *
     * Supports search (by student name or email), pagination and dynamic sorting.
     */
    @GetMapping
    public ResponseEntity<StudentPerformanceListResponse> getStudentsPerformance(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "totalSubmissions") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @AuthenticationPrincipal UserPrincipal principal) {

        log.info("Admin student performance list query: search={}, page={}, size={}, sortBy={}, sortDir={}",
                search, page, size, sortBy, sortDir);

        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        
        // Map common sort keys to match select aliases
        String resolvedSortBy = sortBy;
        if ("studentName".equals(sortBy) || "name".equals(sortBy)) {
            resolvedSortBy = "studentName";
        }

        Sort sort = Sort.by(direction, resolvedSortBy);
        Pageable pageable = PageRequest.of(page, size, sort);

        String orgId = principal.getOrganizationId();

        StudentPerformanceListResponse response = submissionService.getStudentPerformanceList(search, pageable, orgId);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/admin/coding-labs/students/{studentId}
     *
     * Returns statistics, difficulty breakdown and recent submissions for a specific student.
     */
    @GetMapping("/{studentId}")
    public ResponseEntity<StudentDetailsDTO> getStudentPerformanceDetails(
            @PathVariable String studentId,
            @AuthenticationPrincipal UserPrincipal principal) {

        log.info("Admin student performance details query: studentId={}", studentId);

        String orgId = principal.getOrganizationId();

        StudentDetailsDTO response = submissionService.getStudentPerformanceDetails(studentId, orgId);
        return ResponseEntity.ok(response);
    }
}
