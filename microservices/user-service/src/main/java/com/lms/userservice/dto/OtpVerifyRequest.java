package com.lms.userservice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class OtpVerifyRequest {
    @NotBlank(message = "Mobile number is required")
    @Pattern(
            regexp = "^\\+91[6-9]\\d{9}$",
            message = "Mobile number must start with +91 followed by a 10-digit number starting with 6-9"
    )
    private String mobile;
    @NotBlank(message = "OTP is required")
    @Size(min = 4, max = 8, message = "OTP must be between 4 and 8 digits")
    @Pattern(
            regexp = "^\\d+$",
            message = "OTP must contain digits only"
    )
    private String otp;

}
