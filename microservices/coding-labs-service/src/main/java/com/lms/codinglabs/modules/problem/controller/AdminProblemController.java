package com.lms.codinglabs.modules.problem.controller;

import com.lms.codinglabs.modules.problem.dto.*;
import com.lms.codinglabs.modules.problem.service.ProblemService;
import com.lms.codinglabs.shared.dto.ApiResponse;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/admin/coding-labs/problems")
@RequiredArgsConstructor
public class AdminProblemController {

    private final ProblemService problemService;

    /**
     * GET /admin/coding-labs/problems
     * All problems with optional status / difficulty / title-search filters.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProblemSummaryDTO>>> getAllProblems(
            @RequestParam(required = false) ProblemStatus status,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size,
                Sort.by("createdAt").descending());

        return ResponseEntity.ok(ApiResponse.success(
                problemService.getAllProblems(status, difficulty, search, pageable)));
    }

    /**
     * POST /admin/coding-labs/problems
     * Create a new problem with examples, boilerplates, and solutions.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ProblemDTO>> createProblem(
            @Valid @RequestBody ProblemCreateRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Problem created successfully",
                        problemService.createProblem(request)));
    }

    /**
     * PUT /admin/coding-labs/problems/{id}
     * Update an existing problem — null fields are left unchanged.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProblemDTO>> updateProblem(
            @PathVariable UUID id,
            @Valid @RequestBody ProblemUpdateRequest request) {

        return ResponseEntity.ok(ApiResponse.success("Problem updated successfully",
                problemService.updateProblem(id, request)));
    }

    /**
     * DELETE /admin/coding-labs/problems/{id}
     * Hard-delete a problem and all its test cases / examples.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProblem(
            @PathVariable UUID id) {

        problemService.deleteProblem(id);
        return ResponseEntity.ok(ApiResponse.success("Problem deleted successfully", null));
    }

    /**
     * PATCH /admin/coding-labs/problems/{id}/status
     * Toggle PUBLISHED / DRAFT status.
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ProblemDTO>> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody ProblemStatusUpdateRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                problemService.updateProblemStatus(id, request.getStatus())));
    }

    /**
     * POST /admin/coding-labs/problems/{id}/test-cases
     * Add a single test case — enforces max 2 visible test cases.
     */
    @PostMapping("/{id}/test-cases")
    public ResponseEntity<ApiResponse<TestCaseDTO>> addTestCase(
            @PathVariable UUID id,
            @Valid @RequestBody TestCaseCreateRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Test case added successfully",
                        problemService.addTestCase(id, request)));
    }

    /**
     * DELETE /admin/coding-labs/problems/{id}/test-cases/{testCaseId}
     * Remove a specific test case from a problem.
     */
    @DeleteMapping("/{id}/test-cases/{testCaseId}")
    public ResponseEntity<ApiResponse<Void>> deleteTestCase(
            @PathVariable UUID id,
            @PathVariable UUID testCaseId) {

        problemService.deleteTestCase(id, testCaseId);
        return ResponseEntity.ok(ApiResponse.success("Test case deleted successfully", null));
    }

    /**
     * PUT /admin/coding-labs/problems/{id}/solutions
     * Replace the entire solutions map (language → code).
     */
    @PutMapping("/{id}/solutions")
    public ResponseEntity<ApiResponse<ProblemDTO>> updateSolutions(
            @PathVariable UUID id,
            @Valid @RequestBody SolutionUpdateRequest request) {

        return ResponseEntity.ok(ApiResponse.success("Solutions updated successfully",
                problemService.updateSolutions(id, request)));
    }
}
