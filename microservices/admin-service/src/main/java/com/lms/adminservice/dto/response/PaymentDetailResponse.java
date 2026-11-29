package com.lms.adminservice.dto.response;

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
    private String courseId;
    private Double amount;
    private String status;
    private LocalDateTime createdAt;
}
