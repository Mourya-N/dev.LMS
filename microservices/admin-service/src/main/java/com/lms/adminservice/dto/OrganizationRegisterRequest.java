package com.lms.adminservice.dto;

import com.lms.adminservice.model.Organization;
import jakarta.validation.constraints.*;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationRegisterRequest {

    @NotBlank(message = "Organization name is required")
    private String name;

    @NotBlank(message = "Domain is required")
    private String domain;

    @NotNull(message = "License type is required")
    private Organization.Plan licenseType;

    @NotNull(message = "Max admins is required")
    @Min(1)
    private Integer maxAdmins;

    @NotNull(message = "Max students is required")
    @Min(1)
    private Integer maxStudents;
}
