package com.lms.contentservice.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SectionResponseDTO {
    private String id;
    private String title;
    private String description;
    private String courseId;
    private String organizationId;
    private Integer sequenceNumber;
    private Boolean isFree;
    private List<String> prerequisiteSectionIds;
    private String notesUrl;
    private Integer duration;
    private Boolean isPublished;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
