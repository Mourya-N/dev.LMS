package com.lms.devicemanagementservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeviceCheckResponse {
    private boolean allowed;
    private String status; // ALLOWED, CONFLICT
    private String message;
    
    // Active device info in case of conflict
    private String activeDeviceType;
    private String activeDeviceCompany;
    private String activeDeviceUsername;
    private String activeLocation;
    private LocalDateTime activeLoginTime;
}
