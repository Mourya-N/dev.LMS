package com.lms.codinglabs.modules.submission.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

/**
 * Response body from Judge0 GET /submissions/{token} endpoint.
 * Only the fields we actually use are mapped.
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class JudgeResultDTO {

    private String token;

    /** Judge0 status object — has id and description. */
    private StatusDTO status;

    @JsonProperty("stdout")
    private String stdout;

    @JsonProperty("stderr")
    private String stderr;

    @JsonProperty("compile_output")
    private String compileOutput;

    @JsonProperty("time")
    private String time;          // seconds as string e.g. "0.123"

    @JsonProperty("memory")
    private Integer memory;       // KB

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class StatusDTO {
        private Integer id;
        private String description;
    }
}
