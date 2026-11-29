package com.lms.examservice.repository;

import com.lms.examservice.model.Exam;
import com.lms.examservice.model.ExamResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ExamResultRepository extends JpaRepository<ExamResult, Long> {
    Optional<ExamResult> findByExamIdAndUserId(Exam examId, Long userId);
    List<ExamResult> findByUserId(Long userId);

    @Query("SELECT er FROM ExamResult er WHERE er.examId.id = :examId")
    List<ExamResult> findByExamId(@Param("examId") Long examId);
}

