package com.lms.assignmentservice.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskSubmissionDTO {
    private Long id;
    private Long taskId;
    private String studentId;
    private String studentName;
    private String studentEmail;
    private String completedDescription;
    private String filePath;
    private String githubRepo;
    private String liveProjectUrl;
    private String driveLink;
    private Double allocatedMarks;
    private Integer xpEarned;
    private LocalDateTime submittedAt;
}
