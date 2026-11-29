package com.lms.codinglabs.modules.lab.repository;

import com.lms.codinglabs.modules.lab.entity.LabProblem;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LabProblemRepository extends JpaRepository<LabProblem, UUID> {

    List<LabProblem> findByLabIdOrderByOrderIndexAsc(UUID labId);

    Optional<LabProblem> findByLabIdAndProblemId(UUID labId, UUID problemId);

    boolean existsByLabIdAndProblemId(UUID labId, UUID problemId);

    void deleteByLabIdAndProblemId(UUID labId, UUID problemId);

    void deleteByProblemId(UUID problemId);

    long countByLabId(UUID labId);
}
