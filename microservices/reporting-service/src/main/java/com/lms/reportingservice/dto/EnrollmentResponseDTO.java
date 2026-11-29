package com.lms.reportingservice.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EnrollmentResponseDTO {
    private Long id;
    private Long userId;
    private String courseId;
    private LocalDate dateEnrolled;
    private String status;
    private String paymentStatus;
}
