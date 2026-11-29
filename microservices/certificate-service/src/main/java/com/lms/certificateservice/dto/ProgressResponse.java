package com.lms.certificateservice.dto;
//

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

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
