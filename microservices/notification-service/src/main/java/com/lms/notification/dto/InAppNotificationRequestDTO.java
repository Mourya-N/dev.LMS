package com.lms.notification.dto;

import com.lms.notification.entity.enums.InAppNotificationType;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InAppNotificationRequestDTO {
    private List<Long> userIds;
    private String title;
    private String message;
    private InAppNotificationType type;
    private Long referenceId;
    private String redirectUrl;
}
