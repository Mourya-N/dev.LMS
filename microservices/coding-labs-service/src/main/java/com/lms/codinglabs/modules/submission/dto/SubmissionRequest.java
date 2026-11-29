package com.lms.codinglabs.modules.submission.dto;

import com.lms.codinglabs.shared.enums.Language;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

/** Payload sent by the student to submit for grading. */
@Data
public class SubmissionRequest {

    @NotNull
    private UUID problemId;

    /** Optional — only present when submitting inside a lab. */
    private UUID labId;

    @NotBlank
    private String code;

    @NotNull
    private Language language;

    /** Frontend sends true when it detected a paste event. */
    private boolean pasteDetected = false;
}
