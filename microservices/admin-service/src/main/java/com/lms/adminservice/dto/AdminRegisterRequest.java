package com.lms.adminservice.dto;

import com.lms.adminservice.model.Admin;
import com.lms.adminservice.validation.ValidPhoneNumber;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminRegisterRequest {

    @NotBlank
    private String name;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String password;

    @NotBlank
    @ValidPhoneNumber(message = "Invalid phone number")
    private String phoneNumber;

    @NotNull
    private Admin.Role role;

    @NotBlank
    private String organizationId;
}
