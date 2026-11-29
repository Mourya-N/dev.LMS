package com.lms.codinglabs.modules.submission.dto;

import lombok.Builder;
import lombok.Data;

/** Result of a quick run — returned synchronously. */
@Data
@Builder
public class RunResultDTO {

    /** Stdout produced by the program. */
    private String output;

    /** Stderr / compiler error (if any). */
    private String error;

    private Integer runtimeMs;
    private Integer memoryKb;

    /**
     * Judge0 status description (e.g. "Accepted", "Time Limit Exceeded").
     * Not a graded verdict — just informational for the run panel.
     */
    private String status;
}
