package com.lms.examservice.mapper;

import com.lms.examservice.dto.*;
import com.lms.examservice.enums.EvaluationStatus;
import com.lms.examservice.enums.ExamAttemptStatus;
import com.lms.examservice.model.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class ExamAttemptMapper {

    public static ExamAttempt toEntity(ExamAttemptRequestDTO dto, Exam exam) {
        ExamAttempt attempt = ExamAttempt.builder()
                .exam(exam)
                .userId(dto.getUserId())
                .status(ExamAttemptStatus.IN_PROGRESS)
                .startedAt(dto.getStartedAt() != null ? dto.getStartedAt() : LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .score(0.0)
                .build();

        if (dto.getQuestionAttempts() != null) {
            List<QuestionAttempt> questionAttempts = dto.getQuestionAttempts().stream()
                    .map(q -> {
                        QuestionAttempt qa = new QuestionAttempt();
                        qa.setQuestion(Question.builder().id(q.getQuestionId()).build());
                        qa.setAnswerText(q.getAnswerText());
                        qa.setSelectedOptionId(q.getSelectedOptionId());
                        qa.setCodeSubmission(q.getCodeSubmission());
                        qa.setLanguage(q.getLanguage());
                        qa.setEvaluationStatus(EvaluationStatus.PENDING);
                        qa.setExamAttempt(attempt);
                        return qa;
                    }).collect(Collectors.toList());

            attempt.setQuestionAttempts(questionAttempts);
        }

        return attempt;
    }

    public static ExamAttemptResponseDTO toResponseDTO(ExamAttempt attempt) {
        ExamAttemptResponseDTO dto = new ExamAttemptResponseDTO();
        dto.setId(attempt.getId());
        dto.setExamId(attempt.getExam().getId());
        dto.setUserId(attempt.getUserId());
        dto.setStartedAt(attempt.getStartedAt());
        dto.setSubmittedAt(attempt.getSubmittedAt());
        dto.setScore(attempt.getScore());
        dto.setStatus(attempt.getStatus());

        if (attempt.getQuestionAttempts() != null) {
            List<QuestionAttemptResponseDTO> questionDTOs = attempt.getQuestionAttempts().stream()
                    .map(QuestionAttemptMapper::toResponseDTO)
                    .collect(Collectors.toList());
            dto.setQuestionAttempts(questionDTOs);
        }

        return dto;
    }

    public static ExamResultResponseDTO toResultDTO(ExamAttempt attempt) {
        ExamResultResponseDTO dto = new ExamResultResponseDTO();
        dto.setExamId(attempt.getExam() != null ? attempt.getExam().getId() : null);
        dto.setUserId(attempt.getUserId());
        dto.setScore(attempt.getScore());
        dto.setSubmittedAt(attempt.getSubmittedAt());
        Integer totalMarks = attempt.getExam() != null ? attempt.getExam().getTotalMarks() : null;
        double percentage = (totalMarks != null && totalMarks > 0) ? (attempt.getScore() * 100.0) / totalMarks : 0.0;
        dto.setPercentage(percentage);

        double passingThreshold = (attempt.getExam() != null && attempt.getExam().getPassingPercentage() != null)
                ? attempt.getExam().getPassingPercentage() : 40.0;
        dto.setStatus(percentage >= passingThreshold ? "PASSED" : "FAILED");

        return dto;
    }


}
