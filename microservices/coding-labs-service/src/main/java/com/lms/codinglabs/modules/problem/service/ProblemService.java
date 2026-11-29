package com.lms.codinglabs.modules.problem.service;

import com.lms.codinglabs.modules.problem.dto.*;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface ProblemService {

    // ─── Student APIs ──────────────────────────────────────────────────────────

    /** Paginated list of PUBLISHED problems with optional filters. */
    PageResponse<ProblemSummaryDTO> getPublishedProblems(
            Difficulty difficulty, String tag, String language, String userId, Pageable pageable);

    /** Full problem detail. If includeAllTestCases is true, returns all test cases. */
    ProblemDTO getProblemById(UUID problemId, boolean includeAllTestCases);

    /** Solution map — requires at least one submission for this problem unless the user is an admin. */
    java.util.Map<String, String> getProblemSolution(UUID problemId, String userId, boolean isAdmin);

    // ─── Admin APIs ───────────────────────────────────────────────────────────

    /** All problems with optional status/difficulty/search filters. */
    PageResponse<ProblemSummaryDTO> getAllProblems(
            ProblemStatus status, Difficulty difficulty, String search, Pageable pageable);

    /** Create a new problem (and cascade examples). */
    ProblemDTO createProblem(ProblemCreateRequest request);

    /** Update an existing problem (null fields = unchanged). */
    ProblemDTO updateProblem(UUID problemId, ProblemUpdateRequest request);

    /** Hard-delete a problem and all its test cases / examples. */
    void deleteProblem(UUID problemId);

    /** Toggle PUBLISHED / DRAFT status. */
    ProblemDTO updateProblemStatus(UUID problemId, ProblemStatus status);

    /** Add a single test case — enforces max 2 visible test cases. */
    TestCaseDTO addTestCase(UUID problemId, TestCaseCreateRequest request);

    /** Delete a single test case from a problem. */
    void deleteTestCase(UUID problemId, UUID testCaseId);

    /** Replace the entire solutions map for a problem. */
    ProblemDTO updateSolutions(UUID problemId, SolutionUpdateRequest request);
}
