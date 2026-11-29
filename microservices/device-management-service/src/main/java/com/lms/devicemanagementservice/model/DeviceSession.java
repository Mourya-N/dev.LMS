package com.lms.devicemanagementservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "device_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeviceSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String deviceUsername;
    private String deviceId;
    private String deviceType;
    private String deviceCompany;
    private String location;
    private LocalDateTime loginTime;
    private boolean active;
}
