package com.lms.enrollmentservice.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PaymentDetailResponse {
    private Long id;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private Long userId;
    private String courseId;
    private Double amount;
    private String status;
    private String paymentMethod;
    private String organizationId;
    private LocalDateTime createdAt;
}
