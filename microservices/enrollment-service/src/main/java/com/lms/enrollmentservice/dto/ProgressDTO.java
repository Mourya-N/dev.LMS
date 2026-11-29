package com.lms.enrollmentservice.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProgressDTO {
    private Long userId;
    private String courseId;
    private double completionPercentage; // e.g. 0 to 100
}
