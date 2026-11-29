package com.lms.assignmentservice.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentAttemptResponseDTO {
    private Long id;
    private String studentId;
    private String contentId;
    private Double score;
    private String status;
    private LocalDateTime submittedAt;
}
