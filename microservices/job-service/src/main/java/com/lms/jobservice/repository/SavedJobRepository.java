package com.lms.jobservice.repository;

import com.lms.jobservice.model.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, String> {
    List<SavedJob> findByStudentId(String studentId);
    List<SavedJob> findByJobId(String jobId);
    Optional<SavedJob> findByStudentIdAndJobId(String studentId, String jobId);
    void deleteByStudentIdAndJobId(String studentId, String jobId);
}
