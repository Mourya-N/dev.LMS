package com.lms.progressservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContentResponseDto {
    private String id;
    private String title;
    private String description;
    private String contentId;
    private String courseId;
    // Add other fields if needed
}

