// 1. LicenseUsageDTO.java
package com.lms.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LicenseUsageDTO {
    private String organizationId;
    private String organizationName;
    private Integer maxAdmins;
    private Integer maxStudents;
    private Long usedAdmins;
    private Long usedStudents;
}
