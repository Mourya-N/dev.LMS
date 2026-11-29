package com.lms.examservice.mapper;

import com.lms.examservice.dto.QuestionAttemptResponseDTO;
import com.lms.examservice.model.QuestionAttempt;

public class QuestionAttemptMapper {

    public static QuestionAttemptResponseDTO toResponseDTO(QuestionAttempt qa) {
        QuestionAttemptResponseDTO dto = new QuestionAttemptResponseDTO();
        dto.setQuestionId(qa.getQuestion().getId());
        dto.setAnswerText(qa.getAnswerText());
        dto.setSelectedOptionId(qa.getSelectedOptionId());
        dto.setCodeSubmission(qa.getCodeSubmission());
        dto.setLanguage(qa.getLanguage());
        dto.setOutput(qa.getOutput());
        dto.setIsCorrect(qa.getIsCorrect());
        dto.setMarksAwarded(qa.getMarksAwarded());
        dto.setAiFeedback(qa.getAiFeedback());
        dto.setEvaluatedByAi(qa.getEvaluatedByAi());
        dto.setEvaluationStatus(qa.getEvaluationStatus());

        return dto;
    }
}
