package com.lms.assignmentservice.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentReportItemDTO {
    private String id; // contentId (String) or taskId (Long stringified)
    private String title;
    private String courseId;
    private String courseName;
    private String type; // "QUIZ", "TASK", "CODING"
    private Integer totalQuestions;
    private Double totalMarks;
    private boolean published;
    private String dueDate;
}
