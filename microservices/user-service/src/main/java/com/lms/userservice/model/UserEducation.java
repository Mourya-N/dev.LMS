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
public class UserEducation {
    private String degree;
    private String institution;
    private String startDate;
    private String endDate;
    private String gpa;
    
    @Lob
    private String details;
}
