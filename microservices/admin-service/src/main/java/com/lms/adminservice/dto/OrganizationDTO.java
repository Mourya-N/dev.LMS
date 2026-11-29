package com.lms.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationDTO {
    private String id;
    private String name;
    private String domain;
    private String licenseType;
    private Integer maxAdmins;
    private Integer maxStudents;
    private Boolean isActive;
    private String logoUrl;
    private LocalDateTime createdAt;
}
