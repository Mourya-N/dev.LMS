package com.lms.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminResponseDTO {
    private String id;                  // UUID as String
    private String name;
    private String email;
    private String phoneNumber;
    private String role;
    private String organizationId;      // Include org UUID
    private String organizationName;
    private boolean isApproved;
}
