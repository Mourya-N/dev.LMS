package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {
    private Long id;
    private String title;
    private String category;
    private String timeAgo;
    private String status;
    private String severity;
    private String authorInitial;
    private String authorName;
    private String content;
    private String reporterName;
    private String reporterAvatar;
    private Integer reportsCount;
    private Boolean actionRequired;
    private Long postId;
}
