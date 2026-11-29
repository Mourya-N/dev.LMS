package com.lms.examservice.dto;

import lombok.Data;
import java.util.List;

@Data
public class ExamAttemptRequestDTO {
    private Long examId;
    private Long userId;
    private java.time.LocalDateTime startedAt;
    private List<QuestionAttemptRequestDTO> questionAttempts;
}
