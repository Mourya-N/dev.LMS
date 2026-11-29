package com.lms.examservice.dto;

import lombok.Data;

@Data
public class QuestionBankRequestDTO {
    private String name;
    private String description;
    private String courseId;
}
