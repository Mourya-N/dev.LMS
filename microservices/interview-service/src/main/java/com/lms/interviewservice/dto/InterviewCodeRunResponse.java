package com.lms.interviewservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewCodeRunResponse {
    private boolean allPassed;
    private List<TestCaseResult> results;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TestCaseResult {
        private Long id;
        private String input;
        private String expected;
        private String actual;
        private String error;
        private String status; // "passed", "failed", "error"
        private boolean passed;
        private Integer runtimeMs;
    }
}
