package com.lms.examservice.dto;

import lombok.Data;

@Data
public class CodingTestCaseDTO {
    private String input;
    private String expectedOutput;
    private boolean isSample;
}
