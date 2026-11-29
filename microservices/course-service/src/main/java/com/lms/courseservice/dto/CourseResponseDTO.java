package com.lms.courseservice.dto;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseResponseDTO {

    private String id;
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
    private String visibility;

    private Boolean isPublished;
    private Boolean isDeleted;

    private String organizationId;
    private String createdByAdminId;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String level;
    private String duration;
    private String instructorName;
    private Double rating;
    private Integer reviewCount;

    // Clone metadata
    private Boolean isCloned;
    private String originalCourseId;
    private LocalDateTime clonedAt;
    private LocalDate startDate;
}
