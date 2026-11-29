package com.lms.courseservice.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CloneCourseRequestDTO {

    private String sourceCourseId;
    private String newTitle;
    private LocalDate startDate;
    private Boolean publishContentImmediately;
    private String organizationId;
    private String createdByAdminId;

    // Custom copy toggles
    private Boolean cloneSyllabus;
    private Boolean cloneAssignments;
    private Boolean cloneReviews;
    private Boolean cloneFaq;

    private String thumbnailUrl;
    private Double price;
    private Boolean isFree;
}
