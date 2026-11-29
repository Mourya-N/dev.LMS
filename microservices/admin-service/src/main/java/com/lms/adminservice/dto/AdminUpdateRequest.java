package com.lms.adminservice.dto;

import com.lms.adminservice.validation.ValidPhoneNumber;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminUpdateRequest {

    @NotBlank
    private String name;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @ValidPhoneNumber(message = "Invalid phone number")
    private String phoneNumber;

    @NotBlank
    private String organizationId;

    // Optional for edit. If not provided, existing password is preserved.
    private String password;
}
