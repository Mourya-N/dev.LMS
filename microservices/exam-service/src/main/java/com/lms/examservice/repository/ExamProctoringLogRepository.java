package com.lms.examservice.repository;

import com.lms.examservice.model.ExamProctoringLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamProctoringLogRepository extends JpaRepository<ExamProctoringLog, Long> {
    List<ExamProctoringLog> findByExamAttemptId(Long examAttemptId);
}
