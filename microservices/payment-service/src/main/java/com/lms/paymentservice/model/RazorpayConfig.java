package com.lms.paymentservice.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "razorpay_configs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RazorpayConfig {

    @Id
    private String organizationId;

    private String keyId;

    private String secretKey;

    private String webhookSecret;
}
