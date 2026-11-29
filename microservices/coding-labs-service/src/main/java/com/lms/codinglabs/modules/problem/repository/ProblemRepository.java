package com.lms.codinglabs.modules.problem.repository;

import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, UUID> {

    // Student: published problems with optional difficulty + tag filter
    @Query("SELECT DISTINCT p FROM Problem p LEFT JOIN p.tags t " +
           "WHERE p.status = 'PUBLISHED' " +
           "AND (:difficulty IS NULL OR p.difficulty = :difficulty) " +
           "AND (:tag IS NULL OR t = :tag)")
    Page<Problem> findPublishedProblems(
            @Param("difficulty") Difficulty difficulty,
            @Param("tag") String tag,
            Pageable pageable);

    // Student: published problems filtered by allowed language
    @Query("SELECT DISTINCT p FROM Problem p LEFT JOIN p.allowedLanguages l " +
           "WHERE p.status = 'PUBLISHED' " +
           "AND (:difficulty IS NULL OR p.difficulty = :difficulty) " +
           "AND (:language IS NULL OR l = :language)")
    Page<Problem> findPublishedByLanguage(
            @Param("difficulty") Difficulty difficulty,
            @Param("language") String language,
            Pageable pageable);

    // Admin: all problems with optional status, difficulty, and title search
    @Query("SELECT p FROM Problem p " +
           "WHERE (:status IS NULL OR p.status = :status) " +
           "AND (:difficulty IS NULL OR p.difficulty = :difficulty) " +
           "AND (:search IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Problem> findAllWithFilters(
            @Param("status") ProblemStatus status,
            @Param("difficulty") Difficulty difficulty,
            @Param("search") String search,
            Pageable pageable);

    // Stats: count by status + difficulty (for analytics)
    @Query("SELECT COUNT(p) FROM Problem p " +
           "WHERE p.status = :status AND p.difficulty = :difficulty")
    long countByStatusAndDifficulty(
            @Param("status") ProblemStatus status,
            @Param("difficulty") Difficulty difficulty);

    // Batch fetch by IDs (e.g., for lab problem lists)
    @Query("SELECT p FROM Problem p WHERE p.id IN :ids")
    List<Problem> findAllByIdIn(@Param("ids") List<UUID> ids);
}
