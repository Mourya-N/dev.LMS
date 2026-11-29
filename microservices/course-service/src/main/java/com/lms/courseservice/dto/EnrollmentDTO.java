package com.lms.courseservice.dto;

import lombok.*;

import java.time.LocalDate;

/**
 * Minimal Enrollment DTO used when fetching enrolled students from enrollment-service via Feign.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentDTO {

    private Long id;
    private Long userId;
    private String courseId;
    private LocalDate dateEnrolled;
    private String status;
    private String paymentStatus;
}
