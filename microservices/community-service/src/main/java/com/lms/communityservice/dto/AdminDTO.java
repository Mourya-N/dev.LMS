package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AdminDTO {
    private String id;
    private String name;
    private String email;
    private String phoneNumber;
    private String role;
    private String organizationId;
    private String organizationName;
    private boolean approved;
}

