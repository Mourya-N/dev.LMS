package com.lms.userservice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ResetPasswordRequest {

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

    @NotBlank(message = "New password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$",
            message = "Password must contain at least one uppercase, one lowercase, one digit, and one special character"
    )
    private String newPassword;

}