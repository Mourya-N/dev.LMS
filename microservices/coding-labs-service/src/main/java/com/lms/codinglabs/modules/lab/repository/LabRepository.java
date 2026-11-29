package com.lms.codinglabs.modules.lab.repository;

import com.lms.codinglabs.modules.lab.entity.Lab;
import com.lms.codinglabs.shared.enums.LabStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface LabRepository extends JpaRepository<Lab, UUID> {

    // Student: find labs assigned to a specific batch
    @Query("""
        SELECT l FROM Lab l
        WHERE l.batchId = :batchId
        ORDER BY l.deadline ASC
        """)
    List<Lab> findByBatchId(@Param("batchId") String batchId);

    // Admin: all labs with optional search
    @Query("""
        SELECT l FROM Lab l
        WHERE (:search IS NULL
               OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY l.createdAt DESC
        """)
    Page<Lab> findAllWithSearch(
        @Param("search") String search,
        Pageable pageable
    );

    // Scheduler: find labs whose deadline has passed but status is not ENDED
    @Query("""
        SELECT l FROM Lab l
        WHERE l.deadline < :now
        AND l.status <> 'ENDED'
        """)
    List<Lab> findExpiredLabs(@Param("now") LocalDateTime now);

    // Scheduler: find upcoming labs whose deadline is in the future
    // and status is still UPCOMING — activate them
    @Query("""
        SELECT l FROM Lab l
        WHERE l.deadline > :now
        AND l.status = 'UPCOMING'
        AND l.createdAt <= :now
        """)
    List<Lab> findLabsToActivate(@Param("now") LocalDateTime now);

    // Count active labs
    long countByStatus(LabStatus status);
}
