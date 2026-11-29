package com.lms.examservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TestCaseResult {
    private Long id;
    private String input;
    private String expectedOutput;
    private String actualOutput;
    private String error;
    private String status; // "Passed", "Failed", "Error"
    private boolean passed;
    private Integer runtimeMs;
}
