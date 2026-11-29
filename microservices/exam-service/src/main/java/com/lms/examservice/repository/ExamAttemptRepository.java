package com.lms.examservice.repository;

import com.lms.examservice.enums.ExamVisibility;
import com.lms.examservice.model.Exam;
import com.lms.examservice.model.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Repository
public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {

    List<ExamAttempt> findByExamIdAndUserId(Long examId, Long userId);

    java.util.Optional<ExamAttempt> findTopByExamIdAndUserIdOrderByCreatedAtDesc(Long examId, Long userId);
}
