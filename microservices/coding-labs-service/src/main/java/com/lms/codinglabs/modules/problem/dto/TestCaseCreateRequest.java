package com.lms.codinglabs.modules.problem.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestCaseCreateRequest {

    @NotBlank(message = "Input is required")
    private String input;

    @NotBlank(message = "Expected output is required")
    private String expectedOutput;

    @Builder.Default
    private Boolean isVisible = false;

    @Min(value = 0, message = "Score weight must be at least 0")
    @Builder.Default
    private Integer scoreWeight = 1;

    @Builder.Default
    private Integer orderIndex = 0;
}
