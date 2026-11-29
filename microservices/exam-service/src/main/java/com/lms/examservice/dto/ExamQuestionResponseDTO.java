package com.lms.examservice.dto;

import com.lms.examservice.enums.QuestionType;
import lombok.Data;

@Data
public class ExamQuestionResponseDTO {
    private Long questionId;
    private Integer marks;
    private Integer questionOrder;
    private QuestionType type;
}
