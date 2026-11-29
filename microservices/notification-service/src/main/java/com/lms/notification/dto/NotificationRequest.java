package com.lms.notification.dto;

import lombok.Data;

@Data
public class NotificationRequest {
    private String to;
    private String message;
}
