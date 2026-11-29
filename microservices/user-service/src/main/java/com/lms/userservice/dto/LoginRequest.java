package com.lms.userservice.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
    
    private String deviceId;
    private String deviceType;
    private String deviceCompany;
    private String location;
    private boolean force;
}
