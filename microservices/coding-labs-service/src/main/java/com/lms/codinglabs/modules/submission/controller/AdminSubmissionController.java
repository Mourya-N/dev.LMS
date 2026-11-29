package com.lms.codinglabs.modules.submission.controller;

import com.lms.codinglabs.modules.submission.dto.SubmissionDTO;
import com.lms.codinglabs.modules.submission.service.SubmissionService;
import com.lms.codinglabs.shared.dto.PageResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Admin submission monitor endpoints.
 * Base path: /api/admin/coding-labs/submissions
 *
 * Secured to ORG_ADMIN and SUPER_ADMIN via SecurityConfig.
 * Feeds the SubmissionsPage.jsx admin view.
 */
@RestController
@RequestMapping("/admin/coding-labs/submissions")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasAnyRole('ORG_ADMIN','SUPER_ADMIN')")
public class AdminSubmissionController {

    private final SubmissionService submissionService;

    /**
     * GET /api/admin/coding-labs/submissions
     *
     * Query params (all optional):
     *   labId   — filter by lab UUID
     *   userId  — filter by student userId string
     *   verdict — filter by verdict enum name (ACCEPTED, WRONG_ANSWER, ...)
     *   page    — 0-based page number (default 0)
     *   size    — page size (default 20, max 100)
     */
    @GetMapping
    public ResponseEntity<PageResponse<SubmissionDTO>> getAllSubmissions(
            @RequestParam(required = false) UUID labId,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) String verdict,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        size = Math.min(size, 100);
        Pageable pageable = PageRequest.of(page, size);

        log.info("Admin submissions query: labId={} userId={} verdict={} page={} size={}",
                labId, userId, verdict, page, size);

        PageResponse<SubmissionDTO> response =
                submissionService.getAllSubmissions(labId, userId, verdict, pageable);

        return ResponseEntity.ok(response);
    }
}
