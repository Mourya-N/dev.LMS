package com.lms.progressservice.dto;
//
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProgressResponse {
    private Long userId;
    private String courseId;
    private int completedModules;
    private int totalModules;
    private int percentageCompleted;
}
