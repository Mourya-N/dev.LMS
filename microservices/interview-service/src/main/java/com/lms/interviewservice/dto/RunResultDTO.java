package com.lms.interviewservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunResultDTO {
    private String output;
    private String error;
    private Integer runtimeMs;
    private Integer memoryKb;
    private String status;
}
