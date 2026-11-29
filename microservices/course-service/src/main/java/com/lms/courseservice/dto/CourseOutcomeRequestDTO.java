package com.lms.courseservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseOutcomeRequestDTO {
    private String courseId;
    private String description;
    private Integer sequenceNumber;
}
