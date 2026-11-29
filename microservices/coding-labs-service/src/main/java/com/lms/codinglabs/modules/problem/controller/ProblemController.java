package com.lms.codinglabs.modules.problem.controller;

import com.lms.codinglabs.modules.problem.dto.ProblemDTO;
import com.lms.codinglabs.modules.problem.dto.ProblemSummaryDTO;
import com.lms.codinglabs.modules.problem.service.ProblemService;
import com.lms.codinglabs.modules.submission.dto.SubmissionDTO;
import com.lms.codinglabs.modules.submission.service.SubmissionService;
import com.lms.codinglabs.shared.dto.ApiResponse;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.security.JwtUtil;
import com.lms.codinglabs.shared.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/coding-labs/problems")
@RequiredArgsConstructor
public class ProblemController {

    private final ProblemService problemService;
    private final SubmissionService submissionService;
    private final JwtUtil jwtUtil;

    /**
     * GET /coding-labs/problems
     * Paginated list of published problems with optional filters.
     * Accessible by authenticated students.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProblemSummaryDTO>>> getProblems(
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String language,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserPrincipal principal) {

        Pageable pageable = PageRequest.of(page, size,
                Sort.by("difficulty").ascending().and(Sort.by("title").ascending()));

        String userId = principal != null ? principal.getUserId() : null;

        return ResponseEntity.ok(ApiResponse.success(
                problemService.getPublishedProblems(difficulty, tag, language, userId, pageable)));
    }

    /**
     * GET /coding-labs/problems/{id}
     * Full problem detail including examples, visible test cases, and boilerplates.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProblemDTO>> getProblem(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {

        boolean isAdmin = principal != null && 
                ("ORG_ADMIN".equals(principal.getRole()) || "SUPER_ADMIN".equals(principal.getRole()));

        return ResponseEntity.ok(ApiResponse.success(
                problemService.getProblemById(id, isAdmin)));
    }

    /**
     * GET /coding-labs/problems/{id}/solution
     * Returns the solutions map. Requires prior submission unless the caller is an admin.
     */
    @GetMapping("/{id}/solution")
    public ResponseEntity<ApiResponse<Map<String, String>>> getSolution(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {

        String userId = principal != null ? principal.getUserId() : null;
        String role = principal != null ? principal.getRole() : null;
        boolean isAdmin = "ORG_ADMIN".equals(role) || "SUPER_ADMIN".equals(role);

        return ResponseEntity.ok(ApiResponse.success(
                problemService.getProblemSolution(id, userId, isAdmin)));
    }

    /**
     * GET /coding-labs/problems/{problemId}/submissions
     * Returns all submissions by the current student for a specific problem.
     */
    @GetMapping("/{problemId}/submissions")
    public ResponseEntity<List<SubmissionDTO>> getMySubmissions(
            @PathVariable UUID problemId,
            @AuthenticationPrincipal UserPrincipal user) {

        return ResponseEntity.ok(
                submissionService.getMySubmissions(problemId, user.getUserId()));
    }
}
