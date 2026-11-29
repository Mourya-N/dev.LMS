package com.lms.userservice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class OtpRequest {

    @NotBlank(message = "Mobile number is required")
    @Pattern(
            regexp = "^\\+91[6-9]\\d{9}$",
            message = "Mobile number must start with +91 followed by a 10-digit number starting with 6-9"
    )
    private String mobile;

}
