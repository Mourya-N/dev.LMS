package com.lms.codinglabs.modules.submission.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

/**
 * Request body sent to Judge0 POST /submissions endpoint.
 * Fields use snake_case to match Judge0 API conventions.
 */
@Data
@Builder
public class JudgeSubmissionRequest {

    @JsonProperty("source_code")
    private String sourceCode;

    @JsonProperty("language_id")
    private Integer languageId;

    /** Base64-encoded expected output. */
    @JsonProperty("expected_output")
    private String expectedOutput;

    /** Base64-encoded stdin input. */
    @JsonProperty("stdin")
    private String stdin;

    @JsonProperty("cpu_time_limit")
    private Double cpuTimeLimit;

    @JsonProperty("memory_limit")
    private Integer memoryLimit;
}
