package com.lms.examservice.dto;

import lombok.Data;

/**
 * Minimal projection of user-service's UserResponse — only fields needed for exam reports.
 */
@Data
public class UserResponseDTO {
    private Long id;
    private String name;
    private String email;
    private String mobile;
    private String organizationId;
}
