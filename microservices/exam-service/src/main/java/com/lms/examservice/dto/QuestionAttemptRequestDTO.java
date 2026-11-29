package com.lms.examservice.dto;

import lombok.Data;

@Data
public class QuestionAttemptRequestDTO {
    private Long questionId;
    private String answerText;       // for subjective
    private String selectedOptionId;   // for MCQ
    private String codeSubmission;   // for coding
    private String language;         // e.g., "java", "python"
}
