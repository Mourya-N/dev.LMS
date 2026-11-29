package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentRequest {
    private String title;
    private String description;
    private String fileType = "PDF";
    private String fileUrl;
}
