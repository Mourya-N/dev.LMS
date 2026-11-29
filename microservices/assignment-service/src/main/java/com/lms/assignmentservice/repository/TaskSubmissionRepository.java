package com.lms.assignmentservice.repository;

import com.lms.assignmentservice.model.TaskSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskSubmissionRepository extends JpaRepository<TaskSubmission, Long> {
    List<TaskSubmission> findByTaskId(Long taskId);
    Optional<TaskSubmission> findByTaskIdAndStudentId(Long taskId, String studentId);
}
