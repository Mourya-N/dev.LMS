package com.lms.assignmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentSubmitDTO {
    private String contentId;
    private String studentId;
    private List<QuestionAttemptDTO> questionAttempts;
}
