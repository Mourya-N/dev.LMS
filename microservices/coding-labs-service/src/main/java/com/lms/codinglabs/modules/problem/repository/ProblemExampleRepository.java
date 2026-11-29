package com.lms.codinglabs.modules.problem.repository;

import com.lms.codinglabs.modules.problem.entity.ProblemExample;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProblemExampleRepository extends JpaRepository<ProblemExample, UUID> {

    /** Fetch all examples for a problem, ordered by orderIndex for consistent display. */
    List<ProblemExample> findByProblemIdOrderByOrderIndexAsc(UUID problemId);

    /** Delete all examples for a problem (e.g., full replacement during update). */
    void deleteAllByProblemId(UUID problemId);
}
