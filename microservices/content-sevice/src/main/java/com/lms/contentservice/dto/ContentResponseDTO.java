package com.lms.contentservice.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContentResponseDTO {

    private String id;
    private String courseId;
    private String sectionId;
    private String organizationId;
    private String title;
    private String description;
    private String contentType;
    private String videoUrl;
    private String thumbnailUrl;
    private Integer duration;
    private Integer sequenceNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean isPublished;
    private Boolean isGlobal;
    private LocalDateTime createdAt;
}