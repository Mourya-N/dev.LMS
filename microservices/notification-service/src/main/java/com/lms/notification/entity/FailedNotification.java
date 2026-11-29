package com.lms.notification.entity;

import com.lms.notification.entity.enums.*;
import jakarta.persistence.*;
import lombok.*;



import java.time.LocalDateTime;

@Entity
@Table(name = "failed_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FailedNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_type", length = 50, columnDefinition = "VARCHAR(50)")
    private UserType userType;

    @Column(name = "event_type")
    private String eventType;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", length = 50, columnDefinition = "VARCHAR(50)")
    private NotificationType notificationType;

    @Enumerated(EnumType.STRING)
    @Column(name = "channel_type", length = 50, columnDefinition = "VARCHAR(50)")
    private ChannelType channelType;

    private String title;

    @Column(length = 2000)
    private String message;

    private String email;
    private String phone;
    private String name;
    private String orgName;
    private String password;
    private String login_url;
    private String instituteCode;

    @Column(length = 1000)
    private String failureReason;

    private int retryCount = 0;

    private LocalDateTime createdAt;
    private LocalDateTime lastAttemptAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.lastAttemptAt = LocalDateTime.now();
    }
}

