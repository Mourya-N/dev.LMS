package com.lms.assignmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentResultDTO {
    private Long attemptId;
    private String contentId;
    private Double score;
    private String status;
    private LocalDateTime submittedAt;
    private List<QuestionResultDTO> questionResults;
}
