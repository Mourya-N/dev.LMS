package com.lms.assignmentservice.repository;

import com.lms.assignmentservice.model.AssignmentAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentAttemptRepository extends JpaRepository<AssignmentAttempt, Long> {
    List<AssignmentAttempt> findByStudentId(String studentId);
    List<AssignmentAttempt> findByStudentIdAndContentId(String studentId, String contentId);
    List<AssignmentAttempt> findByContentIdIn(List<String> contentIds);
    List<AssignmentAttempt> findByContentId(String contentId);
}
