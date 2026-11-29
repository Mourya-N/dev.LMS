package com.lms.reportingservice.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AssignmentAttemptResponseDTO {
    private Long id;
    private String studentId;
    private String contentId;
    private Double score;
    private String status;
    private LocalDateTime submittedAt;
}
