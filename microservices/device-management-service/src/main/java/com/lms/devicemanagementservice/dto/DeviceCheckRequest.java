package com.lms.devicemanagementservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeviceCheckRequest {
    private Long userId;
    private String deviceUsername;
    private String deviceId;
    private String deviceType;
    private String deviceCompany;
    private String location;
    private boolean force;
}
