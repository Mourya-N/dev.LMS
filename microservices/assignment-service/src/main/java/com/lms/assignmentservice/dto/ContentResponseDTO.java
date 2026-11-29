package com.lms.assignmentservice.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ContentResponseDTO {
    private String id;
    private String courseId;
    private String sectionId;
    private String organizationId;
    private String title;
    private String description;
    private String contentType;
    private Boolean isPublished;
    private LocalDateTime createdAt;
}
