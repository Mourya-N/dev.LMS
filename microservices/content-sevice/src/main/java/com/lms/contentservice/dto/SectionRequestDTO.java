package com.lms.contentservice.dto;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SectionRequestDTO {
    private String title;
    private String description;
    private String courseId;
    private String organizationId;
    private Integer sequenceNumber;
    private Boolean isFree;
    private List<String> prerequisiteSectionIds;
    private String notesUrl;
}
