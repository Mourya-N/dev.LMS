package com.lms.storageservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StorageStatsDTO {
    private Long totalLimit;
    private Long totalConsumed;
    private Long totalVideoSize;
    private Long totalImageSize;
    private Long totalRawSize;
    private List<OrgStorageStatsDTO> organizations;
}
