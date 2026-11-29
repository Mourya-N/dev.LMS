package com.lms.courseservice.dto;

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
    private String type; // COURSE
    private Long referenceId;
    private String redirectUrl;
}
