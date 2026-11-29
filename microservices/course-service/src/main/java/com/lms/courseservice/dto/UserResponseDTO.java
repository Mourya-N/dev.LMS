package com.lms.courseservice.dto;

import lombok.Data;

@Data
public class UserResponseDTO {
    private Long id;
    private String name;
    private String email;
    private String mobile;
    private String organizationId;
    private String learningMode; // ONLINE | OFFLINE
}
