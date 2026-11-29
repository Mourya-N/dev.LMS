package com.lms.jobservice.repository;

import com.lms.jobservice.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, String> {
    List<Job> findByAdminId(String adminId);
    List<Job> findByStatus(String status);
    List<Job> findByCompany(String company);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(DISTINCT j.company) FROM Job j")
    long countUniqueCompanies();
}
