package com.lms.codinglabs.modules.submission.service;

import com.lms.codinglabs.modules.submission.dto.*;
import com.lms.codinglabs.shared.dto.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Service layer for all submission operations.
 */
public interface SubmissionService {

    /**
     * Quick code run — not persisted, result returned synchronously.
     * Requires a valid problemId to load time/memory limits.
     */
    RunResultDTO run(RunRequest request, String userId);

    /**
     * Free-form practice run — no problem required.
     * Executes code against optional stdin with sensible default limits.
     * Not persisted, result returned synchronously.
     */
    RunResultDTO practiceRun(PracticeRunRequest request, String userId);

    /**
     * Full graded submission — persisted immediately with PENDING verdict,
     * then executed asynchronously. Result pushed via WebSocket.
     *
     * @return the initial SubmissionDTO (verdict = PENDING)
     */
    SubmissionDTO submit(SubmissionRequest request, String userId, String studentName);

    /**
     * Returns all submissions by this student for the given problem.
     */
    List<SubmissionDTO> getMySubmissions(UUID problemId, String userId);

    /**
     * Returns all submissions by this student inside a specific lab.
     */
    List<SubmissionDTO> getMyLabSubmissions(UUID labId, String userId);

    /**
     * Admin — paginated list of all submissions with optional filters.
     */
    PageResponse<SubmissionDTO> getAllSubmissions(UUID labId, String userId,
                                                   String verdict, Pageable pageable);

    /**
     * Get paginated student performance metrics for the admin.
     */
    StudentPerformanceListResponse getStudentPerformanceList(String search, Pageable pageable, String orgId);

    /**
     * Get details, breakdown and history for a specific student.
     */
    StudentDetailsDTO getStudentPerformanceDetails(String studentId, String orgId);
}
