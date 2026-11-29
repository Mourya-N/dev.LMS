package com.lms.examservice.dto;

import com.lms.examservice.enums.ExamAttemptStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ExamResultResponseDTO {
    private Long examId;
    private Long userId;
    private Double score;
    private Double percentage;
    private String status; // PASSED / FAILED
    private LocalDateTime submittedAt;
}
