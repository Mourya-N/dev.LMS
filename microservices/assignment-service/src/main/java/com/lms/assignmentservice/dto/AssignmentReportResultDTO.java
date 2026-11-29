package com.lms.assignmentservice.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentReportResultDTO {
    private String studentName;
    private String studentEmail;
    private Double score;
    private Double maxMarks;
    private Double percentage;
    private String status; // "Passed", "Failed", "Submitted", "Graded"
    private String finishedAt;
}
