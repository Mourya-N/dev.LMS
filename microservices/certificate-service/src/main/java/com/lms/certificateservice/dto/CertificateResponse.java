package com.lms.certificateservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@AllArgsConstructor
public class CertificateResponse {
    private String id;
    private String url;
    private LocalDate issueDate;
    private boolean approvedByAdmin;

}
