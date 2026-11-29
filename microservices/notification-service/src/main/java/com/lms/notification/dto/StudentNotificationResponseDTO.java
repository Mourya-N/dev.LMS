package com.lms.notification.dto;

import com.lms.notification.entity.InAppNotification;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentNotificationResponseDTO {
    private List<InAppNotification> unreadNotifications;
    private List<InAppNotification> readNotifications;
    private long unreadCount;
    private long totalCount;
}
