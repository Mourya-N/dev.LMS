package com.lms.paymentservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;


@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String razorpayOrderId;
    private String razorpayPaymentId;
    private Long userId;
    private String courseId;
    private Double amount;
    private String status; // CREATED, PAID, FAILED
    private String paymentMethod; // CARD, UPI
    private Long examId;     // For exam-based payments (nullable)
    private String organizationId;
    private LocalDateTime createdAt;

}
