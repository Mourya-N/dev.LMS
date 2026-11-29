package com.lms.certificateservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CertificateRequest {
    private Long userId;
    private String courseId;
    private boolean approvedByAdmin;
}
