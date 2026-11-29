package com.lms.storageservice.dto;

import lombok.Data;

@Data
public class LiveSessionRequestDTO {
    private Long classId;
    private String label;
    private String scheduledAt;
    private String youtubeVideoId;
    private String youtubeWatchUrl;
    private String youtubeEmbedUrl;
    private String ingestUrl;
}
