package com.lms.storageservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrgStorageStatsDTO {
    private String organizationId;
    private String organizationName;
    private Long allocatedSize;
    private Long consumedSize;
}
