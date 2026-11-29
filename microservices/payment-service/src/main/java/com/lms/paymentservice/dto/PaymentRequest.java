package com.lms.paymentservice.dto;

import lombok.Data;

@Data
public class PaymentRequest {
    private Long userId;
    private Long examId;     // optional
    private String courseId;
    private double amount;
    private String paymentMethod;
    private String organizationId;
}
