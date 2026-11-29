package com.lms.assignmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuestionAttemptDTO {
    private Long questionId;
    private Long selectedOptionId;
    private String answerText;
}
