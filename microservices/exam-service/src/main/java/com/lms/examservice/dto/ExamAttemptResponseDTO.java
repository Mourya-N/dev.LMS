package com.lms.examservice.dto;

import com.lms.examservice.enums.ExamAttemptStatus;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ExamAttemptResponseDTO {
    private Long id;
    private Long examId;
    private Long userId;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private Double score;
    private ExamAttemptStatus status;
    private List<QuestionAttemptResponseDTO> questionAttempts;
}
