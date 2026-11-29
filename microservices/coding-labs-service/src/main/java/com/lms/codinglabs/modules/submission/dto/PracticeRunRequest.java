package com.lms.codinglabs.modules.submission.dto;

import com.lms.codinglabs.shared.enums.Language;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Payload for a free-form Practice Run — no problem required.
 * Students can execute arbitrary code in any supported language.
 */
@Data
public class PracticeRunRequest {

    @NotBlank(message = "Code must not be empty")
    private String code;

    @NotNull(message = "Language must be specified")
    private Language language;

    /** Optional custom stdin for interactive programs. */
    private String stdin;
}
