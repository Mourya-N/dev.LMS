package com.lms.jobservice.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class JobNotificationRequestDto {
    private String notificationType; // "JOB_CREATED"
    private String email;
    private String name;
    private String companyName;
    private String role;
    private String skillsRequired;
    private String ctc;
    private String location;
    private String jobId;
    private List<String> jdPoints;
    private String login_url;
}
