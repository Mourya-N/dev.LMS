package com.lms.examservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamResultDTO {
    private Long examId;
    private Long userId;
    private Double score;
    private String status;
    private String examTitle;
    private String examType;
}

