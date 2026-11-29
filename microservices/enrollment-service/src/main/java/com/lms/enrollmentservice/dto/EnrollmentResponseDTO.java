package com.lms.enrollmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentResponseDTO {
    private Long id;
    private Long userId;
    private String courseId;
    private LocalDate dateEnrolled;
    private String status;
    private String paymentStatus;
    private CourseDto courseDetails;
}
