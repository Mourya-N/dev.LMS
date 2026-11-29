package com.lms.reportingservice.dto;

import lombok.Data;

@Data
public class UserResponseDTO {
    private Long id;
    private String name;
    private String email;
    private String organizationId;
    private String collegeName;
    private String mobile;
    private String bio;
    private String profilePictureUrl;
    private Integer xp;
    private java.time.LocalDateTime createdAt;
}
