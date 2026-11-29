package com.lms.codinglabs.modules.submission.repository;

import com.lms.codinglabs.modules.submission.entity.Submission;
import com.lms.codinglabs.modules.submission.entity.User;
import com.lms.codinglabs.shared.enums.Verdict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, UUID> {

    @Query("SELECT DISTINCT s.problem.id FROM Submission s WHERE s.userId = :userId AND s.verdict = 'ACCEPTED'")
    List<UUID> findSolvedProblemIdsByUserId(@Param("userId") String userId);

    @Query("SELECT DISTINCT s.problem.id FROM Submission s WHERE s.userId = :userId")
    List<UUID> findAttemptedProblemIdsByUserId(@Param("userId") String userId);

    // ─── Used by LabServiceImpl ───────────────────────────────────────────────

    /** Any submission (regardless of verdict) for user+problem. */
    boolean existsByUserIdAndProblemId(String userId, UUID problemId);

    /** Accepted submission for user+problem+lab — used to guard duplicate progress. */
    boolean existsByUserIdAndProblemIdAndLabIdAndVerdict(
            String userId, UUID problemId, UUID labId, Verdict verdict);

    /** Any submission for user+problem+lab — used for "attempted" flag. */
    boolean existsByUserIdAndProblemIdAndLabId(
            String userId, UUID problemId, UUID labId);

    // ─── Used by SubmissionService ────────────────────────────────────────────

    /** Student submission history for a specific problem. */
    List<Submission> findByUserIdAndProblemIdOrderByCreatedAtDesc(
            String userId, UUID problemId);

    /** Student submission history for a specific lab. */
    List<Submission> findByUserIdAndLabIdOrderByCreatedAtDesc(
            String userId, UUID labId);

    // ─── Used by AdminSubmissionController ────────────────────────────────────

    /** All submissions, optionally filtered — paginated for admin monitor. */
    @Query("""
        SELECT s FROM Submission s
        WHERE (:labId IS NULL OR s.lab.id = :labId)
          AND (:userId IS NULL OR s.userId = :userId)
          AND (:verdict IS NULL OR s.verdict = :verdict)
        ORDER BY s.createdAt DESC
        """)
    Page<Submission> findAllWithFilters(
            @Param("labId")   UUID labId,
            @Param("userId")  String userId,
            @Param("verdict") Verdict verdict,
            Pageable pageable);

    // ─── Used by AnalyticsService ─────────────────────────────────────────────

    /**
     * Single aggregate query: returns one row per problem that has at least one
     * terminal submission. Each row is Object[] { problemId, totalCount, acceptedCount }.
     * PENDING submissions are excluded so pass rates are not skewed by in-flight grading.
     */
    @Query("""
        SELECT s.problem.id,
               COUNT(s),
               SUM(CASE WHEN s.verdict = 'ACCEPTED' THEN 1 ELSE 0 END)
        FROM Submission s
        WHERE s.verdict <> 'PENDING'
        GROUP BY s.problem.id
        """)
    List<Object[]> aggregateStatsByProblem();

    /**
     * Count terminal (non-PENDING) submissions by a specific verdict.
     * Used for verdict distribution chart.
     */
    @Query("SELECT COUNT(s) FROM Submission s WHERE s.verdict = :verdict AND s.verdict <> 'PENDING'")
    long countByVerdict(@Param("verdict") Verdict verdict);

    /**
     * Count terminal (non-PENDING) submissions in a date range.
     * Used for trend chart and KPI denominator.
     */
    @Query("""
        SELECT COUNT(s) FROM Submission s
        WHERE s.createdAt >= :start AND s.createdAt < :end
          AND s.verdict <> 'PENDING'
        """)
    long countByDateRange(
            @Param("start") java.time.LocalDateTime start,
            @Param("end")   java.time.LocalDateTime end);

    /**
     * Count terminal (non-PENDING) submissions in a date range with a specific verdict.
     * Used for the submission trend "accepted" series.
     */
    @Query("""
        SELECT COUNT(s) FROM Submission s
        WHERE s.createdAt >= :start AND s.createdAt < :end
          AND s.verdict = :verdict
          AND s.verdict <> 'PENDING'
        """)
    long countByDateRangeAndVerdict(
            @Param("start")   java.time.LocalDateTime start,
            @Param("end")     java.time.LocalDateTime end,
            @Param("verdict") Verdict verdict);

    /**
     * Count all terminal (non-PENDING) submissions across the platform.
     * Used for the KPI "Total Submissions" card.
     */
    @Query("SELECT COUNT(s) FROM Submission s WHERE s.verdict <> 'PENDING'")
    long countTerminalSubmissions();

    /** Average runtime (ms) for ACCEPTED submissions on a specific problem. */
    @Query("""
        SELECT AVG(s.runtimeMs) FROM Submission s
        WHERE s.problem.id = :problemId
          AND s.verdict = 'ACCEPTED'
          AND s.runtimeMs IS NOT NULL
        """)
    Double avgRuntimeByProblem(@Param("problemId") UUID problemId);

    /** Count of distinct students who have ever made a terminal submission. */
    @Query("SELECT COUNT(DISTINCT s.userId) FROM Submission s WHERE s.verdict <> 'PENDING'")
    long countDistinctStudents();

    /** Count of distinct students who have submitted for a specific problem. */
    @Query("""
        SELECT COUNT(DISTINCT s.userId) FROM Submission s
        WHERE s.problem.id = :problemId
        """)
    long countDistinctStudentsByProblem(@Param("problemId") UUID problemId);

    /** Delete all submissions associated with a specific problem. */
    void deleteByProblemId(UUID problemId);

    // ─── Student Performance Module (Admin) ────────────────────────────────────

    @Query(value = """
        SELECT u.id AS studentId,
               u.name AS studentName,
               COUNT(DISTINCT CASE WHEN s.verdict = 'ACCEPTED' THEN s.problem.id END) AS problemsSolved,
               COUNT(s.id) AS totalSubmissions,
               MAX(s.createdAt) AS lastSubmission
        FROM User u
        LEFT JOIN Submission s ON s.userId = u.id
        WHERE u.organizationId = :orgId
          AND (:search IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))
        GROUP BY u.id, u.name
        """,
        countQuery = """
        SELECT COUNT(u.id)
        FROM User u
        WHERE u.organizationId = :orgId
          AND (:search IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Object[]> findStudentPerformanceRaw(
            @Param("search") String search,
            @Param("orgId") String orgId,
            Pageable pageable);

    @Query("""
        SELECT u.name AS studentName,
               COUNT(DISTINCT CASE WHEN s.verdict = 'ACCEPTED' THEN s.problem.id END) AS problemsSolved,
               COUNT(s.id) AS totalSubmissions,
               MAX(s.createdAt) AS lastSubmission
        FROM User u
        LEFT JOIN Submission s ON s.userId = u.id
        WHERE u.id = :studentId AND u.organizationId = :orgId
        GROUP BY u.id, u.name
        """)
    List<Object[]> getStudentStats(
            @Param("studentId") String studentId,
            @Param("orgId") String orgId);

    @Query("""
        SELECT p.difficulty, COUNT(DISTINCT s.problem.id)
        FROM Submission s
        JOIN s.problem p
        JOIN User u ON s.userId = u.id
        WHERE u.id = :studentId AND u.organizationId = :orgId AND s.verdict = 'ACCEPTED'
        GROUP BY p.difficulty
        """)
    List<Object[]> getDifficultyBreakdownRaw(
            @Param("studentId") String studentId,
            @Param("orgId") String orgId);

    @Query("""
        SELECT p.title, p.difficulty, s.verdict, s.createdAt, s.runtimeMs, s.memoryKb
        FROM Submission s
        JOIN s.problem p
        JOIN User u ON s.userId = u.id
        WHERE u.id = :studentId AND u.organizationId = :orgId
        ORDER BY s.createdAt DESC
        """)
    List<Object[]> findRecentSubmissionsRaw(
            @Param("studentId") String studentId,
            @Param("orgId") String orgId);
}

