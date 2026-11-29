package com.lms.assignmentservice.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskDTO {
    private Long id;
    private String courseId;
    private String title;
    private String description;
    private String url;
    private String filePath;
    private Double totalMarks;
    private Integer xp;
    private String dueDate;
    private boolean published;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
