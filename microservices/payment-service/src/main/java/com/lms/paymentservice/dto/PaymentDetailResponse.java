package com.lms.paymentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentDetailResponse {
    private Long id;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private Long userId;
    private String courseId;
    private Double amount;
    private String status;
    private String paymentMethod;
    private Long examId;
    private LocalDateTime createdAt;

    // Student Details
    private String studentName;
    private String studentEmail;
    private String studentMobile;

    // Course Details
    private String courseTitle;
}
