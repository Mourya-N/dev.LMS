package com.lms.enrollmentservice.dto;

import lombok.Data;

@Data
public class PaymentRequest {
    private Long userId;
    private  String CourseId;
    private  double amount;

    public PaymentRequest(Long userId, String id, double amount) {
    }
}
