package com.lms.courseservice.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseRequestDTO {

    private String title;
    private String subtitle;
    private String description;
    private String language;
    private String category;
    private List<String> tags;

    private String thumbnailUrl;
    private String certificateSampleUrl;
    private double price;
    private Boolean isFree;
    private String visibility; // "PUBLIC", "PRIVATE", "ORGANIZATION_ONLY"

    private String organizationId;
    private String createdByAdminId;
    private String level;
    private String duration;
}
