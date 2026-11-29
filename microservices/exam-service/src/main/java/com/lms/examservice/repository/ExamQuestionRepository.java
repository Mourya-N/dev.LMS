package com.lms.examservice.repository;

import com.lms.examservice.model.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {
    Optional<ExamQuestion> findByExamIdAndQuestionId(Long examId, Long questionId);
}
