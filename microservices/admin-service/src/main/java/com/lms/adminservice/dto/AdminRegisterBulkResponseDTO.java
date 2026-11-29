package com.lms.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminRegisterBulkResponseDTO {
    private String email;
    private String status;
    private String reason;

    public static AdminRegisterBulkResponseDTO success(String email) {
        return AdminRegisterBulkResponseDTO.builder()
                .email(email)
                .status("SUCCESS")
                .build();
    }

    public static AdminRegisterBulkResponseDTO failure(String email, String reason) {
        return AdminRegisterBulkResponseDTO.builder()
                .email(email)
                .status("FAILED")
                .reason(reason)
                .build();
    }
}
