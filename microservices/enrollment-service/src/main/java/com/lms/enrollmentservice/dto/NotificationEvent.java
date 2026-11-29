package com.lms.enrollmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationEvent {
    public enum NotificationType {
        EMAIL, IN_APP, BOTH
    }

    private NotificationType type;
    private String recipientEmail;
    private String recipientName;
    private String recipientId;
    private String plainPassword;
    private String organizationName;
    private String organizationId;
    private String courseId;
    private String subject;
    private String message;
    private String link;
    private String eventType;
    
    // Payment details
    private String courseName;
    private Double amount;
    private String paymentId;
    private String orderId;
    private String paymentMethod;
    private String paymentDate;
}
