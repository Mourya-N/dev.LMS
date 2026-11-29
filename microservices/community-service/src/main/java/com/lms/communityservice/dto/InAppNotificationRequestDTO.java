package com.lms.communityservice.dto;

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
    private String type; // ANNOUNCEMENT, PINNED_MESSAGE
    private Long referenceId;
    private String redirectUrl;
}
