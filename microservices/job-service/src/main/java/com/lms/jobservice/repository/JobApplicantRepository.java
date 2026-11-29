package com.lms.jobservice.repository;

import com.lms.jobservice.model.JobApplicant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicantRepository extends JpaRepository<JobApplicant, String> {
    List<JobApplicant> findByJobId(String jobId);
    List<JobApplicant> findByStudentId(String studentId);
    Optional<JobApplicant> findByJobIdAndStudentId(String jobId, String studentId);
    long countByJobId(String jobId);
    List<JobApplicant> findByJobIdAndStatus(String jobId, String status);
}
