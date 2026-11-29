package com.lms.adminservice.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EnrollmentDto {
    private Long id;
    private Long userId;
    private String courseId;
    private String status;         // PENDING, APPROVED
    private String paymentStatus;  // PAID, FREE, PENDING
    private LocalDate dateEnrolled;
}
