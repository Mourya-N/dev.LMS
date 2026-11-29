package com.lms.storageservice.dto;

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
    private String type; // LIVE_CLASS
    private Long referenceId;
    private String redirectUrl;
}
