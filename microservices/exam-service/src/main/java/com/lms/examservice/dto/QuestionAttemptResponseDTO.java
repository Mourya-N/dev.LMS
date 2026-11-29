package com.lms.examservice.dto;

import com.lms.examservice.enums.EvaluationStatus;
import lombok.Data;

@Data
public class QuestionAttemptResponseDTO {
    private Long questionId;
    private String answerText;
    private String selectedOptionId;
    private String codeSubmission;
    private String language;
    private String output;
    private Boolean isCorrect;
    private Double marksAwarded;
    private String aiFeedback;
    private Boolean evaluatedByAi;
    private EvaluationStatus evaluationStatus;
    private Long questionAttemptId;
    private Double instructorMarks;
    private String instructorFeedback;

}
