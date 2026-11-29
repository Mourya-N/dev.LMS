package com.lms.codinglabs.modules.problem.repository;

import com.lms.codinglabs.modules.problem.entity.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TestCaseRepository extends JpaRepository<TestCase, UUID> {

    // Fetch all test cases for a problem, ordered for display
    List<TestCase> findByProblemIdOrderByOrderIndexAsc(UUID problemId);

    // Fetch only visible test cases for student display
    List<TestCase> findByProblemIdAndIsVisibleOrderByOrderIndexAsc(
            UUID problemId, Boolean isVisible);

    // Count visible test cases (used to enforce max 2 visible limit)
    long countByProblemIdAndIsVisible(UUID problemId, Boolean isVisible);

    // Delete all test cases for a problem (used in problem deletion flow)
    void deleteAllByProblemId(UUID problemId);
}
