package com.lms.codinglabs.modules.submission.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TestCaseResult {
    private int index;
    private boolean isVisible;
    private String verdict;
    private boolean passed;
    private String input;          // only populated if isVisible is true
    private String expectedOutput; // only populated if isVisible is true
    private String actualOutput;   // only populated if isVisible is true
    private Integer runtimeMs;
    private Integer memoryKb;
}
