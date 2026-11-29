package com.lms.progressservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class VideoProgressRequest {
    private Long userId;
    private String courseId;
    private String contentId;
    private double currentTime;
    private double duration;
}
