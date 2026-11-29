package com.lms.userservice.dto.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    private Long userId;
    private String courseId;
    private double price;


    public PaymentRequest(Long userId, @NotNull @NotBlank String courseId, double price) {
        this.courseId= courseId;
        this.price= price;
        this.userId=  userId;
    }
}

