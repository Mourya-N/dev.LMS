package com.lms.reportingservice.dto;

import lombok.Data;

@Data
public class ExamResultResponseDTO {
    private Long examId;
    private Long userId;
    private Double score;
    private String status;
    private String examTitle;
    private String examType;
}
