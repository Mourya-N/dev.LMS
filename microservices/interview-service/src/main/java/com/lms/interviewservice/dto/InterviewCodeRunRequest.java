package com.lms.interviewservice.dto;

import lombok.Data;
import java.util.List;

@Data
public class InterviewCodeRunRequest {
    private String code;
    private String language;
    private List<TestCaseInput> testCases;

    @Data
    public static class TestCaseInput {
        private Long id;
        private String input;
        private String expected;
    }
}
