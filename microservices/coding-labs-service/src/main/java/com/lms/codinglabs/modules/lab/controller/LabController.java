package com.lms.codinglabs.modules.lab.controller;

import com.lms.codinglabs.modules.lab.dto.LabProgressDTO;
import com.lms.codinglabs.modules.lab.service.LabService;
import com.lms.codinglabs.modules.submission.dto.SubmissionDTO;
import com.lms.codinglabs.modules.submission.service.SubmissionService;
import com.lms.codinglabs.shared.dto.ApiResponse;
import com.lms.codinglabs.shared.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/coding-labs/labs")
@RequiredArgsConstructor
public class LabController {

    private final LabService labService;
    private final SubmissionService submissionService;

    // Get all labs assigned to the student's batch
    @GetMapping
    public ResponseEntity<ApiResponse<List<LabProgressDTO>>> getMyLabs(
            @RequestParam String batchId,
            @AuthenticationPrincipal UserPrincipal principal) {

        List<LabProgressDTO> labs =
            labService.getLabsForStudent(
                principal.getUserId(), batchId);

        return ResponseEntity.ok(ApiResponse.success(labs));
    }

    // Get specific lab with student progress
    @GetMapping("/{labId}")
    public ResponseEntity<ApiResponse<LabProgressDTO>> getLab(
            @PathVariable UUID labId,
            @AuthenticationPrincipal UserPrincipal principal) {

        LabProgressDTO lab =
            labService.getLabProgress(labId, principal.getUserId());

        return ResponseEntity.ok(ApiResponse.success(lab));
    }

    // Check if lab is currently active
    // Used by frontend to validate paste ban and submit availability
    @GetMapping("/{labId}/active")
    public ResponseEntity<ApiResponse<Boolean>> isLabActive(
            @PathVariable UUID labId) {

        return ResponseEntity.ok(
            ApiResponse.success(labService.isLabActive(labId)));
    }

    /**
     * GET /coding-labs/labs/{labId}/submissions
     * Returns all submissions by the current student inside a specific lab.
     */
    @GetMapping("/{labId}/submissions")
    public ResponseEntity<List<SubmissionDTO>> getMyLabSubmissions(
            @PathVariable UUID labId,
            @AuthenticationPrincipal UserPrincipal user) {

        return ResponseEntity.ok(
                submissionService.getMyLabSubmissions(labId, user.getUserId()));
    }
}
