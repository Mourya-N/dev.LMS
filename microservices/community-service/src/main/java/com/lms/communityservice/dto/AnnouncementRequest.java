package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnnouncementRequest {
    private String title;
    private String description;
    private Boolean isPinned = false;
    private String imageUrl;
    private String pdfUrl;
    private String targetAudience;
}
