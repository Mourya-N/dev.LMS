package com.lms.userservice.model;

import jakarta.persistence.Embeddable;
import jakarta.persistence.Lob;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserInternship {
    private String company;
    private String role;
    private String startDate;
    private String endDate;
    
    @Lob
    private String description;
}
