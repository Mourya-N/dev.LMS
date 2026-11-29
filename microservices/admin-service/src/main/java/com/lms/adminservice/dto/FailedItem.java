package com.lms.adminservice.dto;


import com.lms.adminservice.dto.request.StudentRegisterDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FailedItem {
    private StudentRegisterDTO dto;
    private String reason;
}