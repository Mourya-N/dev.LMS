package com.lms.enrollmentservice.dto;

import lombok.Data;

@Data
public class UserResponseDTO {
    private Long id;
    private String name;
    private String email;
    private boolean restricted;
    private String allowedCourseId;
}
