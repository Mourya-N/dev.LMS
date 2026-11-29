package com.lms.paymentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ManualPaymentRequest {
    private Long userId;
    private String courseId;
    private Double amount;
    private String paymentMethod;
}
