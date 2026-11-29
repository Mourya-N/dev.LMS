package com.lms.codinglabs.modules.lab.repository;

import com.lms.codinglabs.modules.lab.entity.LabEnrollment;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LabEnrollmentRepository
        extends JpaRepository<LabEnrollment, UUID> {

    Optional<LabEnrollment> findByLabIdAndUserId(UUID labId, String userId);

    List<LabEnrollment> findByUserId(String userId);

    boolean existsByLabIdAndUserId(UUID labId, String userId);

    @Query("""
        SELECT e FROM LabEnrollment e
        WHERE e.lab.id = :labId
        ORDER BY e.totalScore DESC
        """)
    List<LabEnrollment> findByLabIdOrderByScoreDesc(
        @Param("labId") UUID labId);
}
