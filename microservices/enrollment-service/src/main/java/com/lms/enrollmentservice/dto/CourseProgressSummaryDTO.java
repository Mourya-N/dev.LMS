package com.lms.enrollmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CourseProgressSummaryDTO {
    private Long userId;
    private int completedCourses;
    private int totalCourses;
    private double completionPercentage;
    private String status; // e.g., "3/5 completed"
    private List<String> completedCourseName;
    private List<String> pendingCourseName;
}
