package com.lms.notification.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lms.notification.entity.enums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String eventType;
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_type", length = 50, columnDefinition = "VARCHAR(50)")
    private UserType userType;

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

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50, columnDefinition = "VARCHAR(50)")
    private NotificationStatus status;

    private int retryCount = 0;

    private LocalDateTime createdAt;
    private LocalDateTime sentAt;

    private String orgName;
    private String login_url;
    private String name;
    private String instituteCode;

    @JsonProperty("isRead")
    private boolean isRead = false;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
