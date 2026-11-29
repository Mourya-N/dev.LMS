package com.lms.codinglabs.modules.submission.dto;

import com.lms.codinglabs.shared.enums.Language;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

/** Payload for a quick "run" (no grading, no persistence). */
@Data
public class RunRequest {

    /**
     * Optional — the problem whose time/memory limits will be used.
     * Null when called from the practice-run adapter (default limits apply).
     */
    private UUID problemId;

    @NotBlank
    private String code;

    @NotNull
    private Language language;

    /** Optional custom stdin — used for freeform run tests. */
    private String stdin;
}
