package com.lms.notification.dto;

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
    private Long userId; // target student for single recipient notifications (like CertificateIssuedEvent)
    private Long createdBy;
    private LocalDateTime createdAt;
}
