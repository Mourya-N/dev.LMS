package com.lms.communityservice.repository;

import com.lms.communityservice.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByOrganizationIdOrderByCreatedAtDesc(String organizationId);
    List<Report> findByOrganizationIdAndStatusOrderByCreatedAtDesc(String organizationId, String status);
}
