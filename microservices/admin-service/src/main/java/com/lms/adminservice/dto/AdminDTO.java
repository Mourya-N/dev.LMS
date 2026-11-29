package com.lms.adminservice.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
public class AdminDTO {

    private final String id;
    private final String name;
    private final String email;
    private final String phoneNumber;
    private final String role;
    private final String organizationId;
    private final String organizationName;
    private final boolean approved;

    @JsonCreator
    public AdminDTO(
            @JsonProperty("id") String id,
            @JsonProperty("name") String name,
            @JsonProperty("email") String email,
            @JsonProperty("phoneNumber") String phoneNumber,
            @JsonProperty("role") String role,
            @JsonProperty("organizationId") String organizationId,
            @JsonProperty("organizationName") String organizationName,
            @JsonProperty("approved") boolean approved
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.role = role;
        this.organizationId = organizationId;
        this.organizationName = organizationName;
        this.approved = approved;
    }
}
