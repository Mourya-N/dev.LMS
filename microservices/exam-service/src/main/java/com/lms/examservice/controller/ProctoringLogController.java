package com.lms.examservice.controller;

import com.lms.examservice.dto.ProctoringLogRequestDTO;
import com.lms.examservice.dto.ProctoringReportDTO;
import com.lms.examservice.service.ProctoringLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exams/proctoring")
@RequiredArgsConstructor
public class ProctoringLogController {

    private final ProctoringLogService proctoringLogService;

    /**
     * Called by student frontend to log a proctoring violation event.
     * Accepts violation type, optional image URL, updated counters, and termination status.
     */
    @PostMapping("/log")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Void> logViolation(@RequestBody ProctoringLogRequestDTO request) {
        proctoringLogService.logViolation(request);
        return ResponseEntity.ok().build();
    }

    /**
     * Called by admin to view the full proctoring report for a specific attempt.
     */
    @GetMapping("/report/{attemptId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ProctoringReportDTO> getReport(@PathVariable Long attemptId) {
        return ResponseEntity.ok(proctoringLogService.getReport(attemptId));
    }
}
