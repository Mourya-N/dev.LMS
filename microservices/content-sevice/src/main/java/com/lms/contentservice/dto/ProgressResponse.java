package com.lms.contentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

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

