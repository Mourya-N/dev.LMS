package com.lms.adminservice.repository;

import com.lms.adminservice.model.ActivityLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    Page<ActivityLog> findByTimestampBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);
    Page<ActivityLog> findTop10ByOrderByTimestampDesc(Pageable pageable);
    Page<ActivityLog> findByUsernameContainingIgnoreCase(String username, Pageable pageable);
    Page<ActivityLog> findAll(Pageable pageable);
}
