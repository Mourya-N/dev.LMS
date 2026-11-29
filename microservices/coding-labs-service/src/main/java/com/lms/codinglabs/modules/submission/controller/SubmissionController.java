package com.lms.codinglabs.modules.submission.controller;

import com.lms.codinglabs.modules.submission.dto.*;
import com.lms.codinglabs.modules.submission.service.SubmissionService;
import com.lms.codinglabs.shared.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;


/**
 * Student-facing submission endpoints.
 *
 * POST /api/coding-labs/submissions/run           — quick run (no grading)
 * POST /api/coding-labs/practice/run             — free-form practice run (no problem needed)
 * POST /api/coding-labs/submissions               — graded submit (202 + WS push)
 */
@RestController
@RequestMapping("/coding-labs")
@RequiredArgsConstructor
@Slf4j
public class SubmissionController {

    private final SubmissionService submissionService;

    // ─── Run code (no grading, no persistence) ───────────────────────────────

    /**
     * POST /api/coding-labs/submissions/run
     * Executes code against a specific problem's stdin and returns stdout synchronously.
     * Uses the problem's configured time/memory limits.
     */
    @PostMapping("/submissions/run")
    public ResponseEntity<RunResultDTO> run(
            @Valid @RequestBody RunRequest request,
            @AuthenticationPrincipal UserPrincipal user) {

        log.info("Run request from userId={} problemId={}",
                user.getUserId(), request.getProblemId());
        RunResultDTO result = submissionService.run(request, user.getUserId());
        return ResponseEntity.ok(result);
    }

    // ─── Free-form practice run (no problem, no persistence) ─────────────────

    /**
     * POST /api/coding-labs/practice/run
     * Executes arbitrary code in any supported language — no problem context needed.
     * Students can use this for free practice in the IDE.
     * Uses default limits: 5 seconds, 128 MB.
     */
    @PostMapping("/practice/run")
    public ResponseEntity<RunResultDTO> practiceRun(
            @Valid @RequestBody PracticeRunRequest request,
            @AuthenticationPrincipal UserPrincipal user) {

        log.info("Practice run from userId={} lang={}", user.getUserId(), request.getLanguage());
        RunResultDTO result = submissionService.practiceRun(request, user.getUserId());
        return ResponseEntity.ok(result);
    }

    // ─── Submit for grading ───────────────────────────────────────────────────

    /**
     * POST /api/coding-labs/submissions
     * Submits code for grading. Returns immediately with PENDING verdict.
     * Final result is pushed via WebSocket to /topic/submissions/{userId}.
     */
    @PostMapping("/submissions")
    public ResponseEntity<?> submit(
            @Valid @RequestBody SubmissionRequest request,
            @AuthenticationPrincipal UserPrincipal user) {

        // Guard: userId must never be null. If it is, the JWT was malformed or
        // expired and slipped past the filter — reject immediately.
        if (user == null || user.getUserId() == null) {
            return ResponseEntity.status(401)
                    .body("Session expired. Please log in again.");
        }

        log.info("Submission from userId={} problemId={} labId={}",
                user.getUserId(), request.getProblemId(), request.getLabId());

        SubmissionDTO dto = submissionService.submit(
                request, user.getUserId(), user.getName());
        return ResponseEntity.accepted().body(dto);
    }
}
