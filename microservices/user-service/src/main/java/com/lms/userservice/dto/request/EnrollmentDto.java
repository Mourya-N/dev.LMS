package com.lms.userservice.dto.request;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EnrollmentDto {

    private Long id;
    private Long userId;
    private String courseId;
    private LocalDate dateEnrolled;
    private Status status;
    private String paymentStatus; // e.g., "PAID" or "FREE"

    public enum Status {
        APPROVED,
        PENDING,
        DROPPED
    }
}
