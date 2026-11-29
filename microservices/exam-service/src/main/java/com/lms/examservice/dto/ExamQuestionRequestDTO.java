package com.lms.examservice.dto;

import lombok.Data;

@Data
public class ExamQuestionRequestDTO {
    private Long questionId;
    private Integer marks;
    private Integer questionOrder;
}
