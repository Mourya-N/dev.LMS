package com.lms.courseservice.dto;

import lombok.*;
import java.util.List;

/**
 * Lightweight DTO used when calling content-service to clone sections.
 * Mirrors the SectionRequestDTO / SectionResponseDTO fields needed for cloning.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SectionCloneDTO {

    private String id;
    private String title;
    private String description;
    private String courseId;
    private String organizationId;
    private Integer sequenceNumber;
    private Boolean isFree;
    private List<String> prerequisiteSectionIds;
    private String notesUrl;
    private Boolean isPublished;
}
