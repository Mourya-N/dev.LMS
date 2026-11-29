package com.lms.courseservice.dto;

import lombok.*;

/**
 * Lightweight DTO for cloning tasks (assignments) from assignment-service.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskCloneDTO {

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
}
