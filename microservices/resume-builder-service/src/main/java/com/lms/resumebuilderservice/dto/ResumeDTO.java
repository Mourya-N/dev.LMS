package com.lms.resumebuilderservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeDTO {

    private String id;
    private String userId;
    private String title;
    private String templateId;

    // JSON strings representing nested data
    private String personalDetails;
    private String workExperience;
    private String education;
    private String projects;
    private String skills;
    private String certifications;
    private String languages;
    private String customSections;

    // Customization
    private String accentColor;
    private String fontFamily;

    private String createdAt;
    private String updatedAt;
}
