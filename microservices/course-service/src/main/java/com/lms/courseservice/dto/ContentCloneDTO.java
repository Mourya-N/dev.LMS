package com.lms.courseservice.dto;

import lombok.*;
import java.time.LocalDateTime;

/**
 * Lightweight DTO used when calling content-service to clone content items (videos/lectures).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContentCloneDTO {

    private String id;
    private String title;
    private String description;
    private String contentType;
    private String videoUrl;
    private String thumbnailUrl;
    private Integer duration;
    private Integer sequenceNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String organizationId;
    private String courseId;
    private String sectionId;
    private Boolean isGlobal;
    private Boolean isPublished;
}
