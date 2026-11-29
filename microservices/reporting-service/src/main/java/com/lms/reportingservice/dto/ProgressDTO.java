package com.lms.reportingservice.dto;

import lombok.Data;

@Data
public class ProgressDTO {
    private Long userId;
    private String courseId;
    private double completionPercentage;
}
