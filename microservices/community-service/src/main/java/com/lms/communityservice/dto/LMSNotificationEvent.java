package com.lms.communityservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LMSNotificationEvent {
    private String eventType;
    private Long referenceId;
    private String title;
    private String message;
    private String courseId;
    private String redirectUrl;
    private Long userId; // target user if single recipient
    private Long createdBy;
    private LocalDateTime createdAt;
}
