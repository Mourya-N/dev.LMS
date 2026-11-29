package com.lms.enrollmentservice.dto;

import lombok.Data;

@Data
public class EnrollmentDto {
    private Long id;
    private Long userId;
    private String courseId;
    private String status;         // PENDING, APPROVED
    private String paymentStatus;  // PAID, FREE, PENDING
}
