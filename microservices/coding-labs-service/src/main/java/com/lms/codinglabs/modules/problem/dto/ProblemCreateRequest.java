package com.lms.codinglabs.modules.problem.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.ScoringRule;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemCreateRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    private String description;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;

    @NotEmpty(message = "At least one language must be allowed")
    @Builder.Default
    private List<Language> allowedLanguages = new ArrayList<>();

    @Builder.Default
    private List<String> tags = new ArrayList<>();

    @Builder.Default
    private List<String> constraints = new ArrayList<>();

    @Builder.Default
    private ProblemStatus status = ProblemStatus.DRAFT;

    @Min(value = 100, message = "Time limit must be at least 100ms")
    @Max(value = 10000, message = "Time limit must not exceed 10000ms")
    @Builder.Default
    private Integer timeLimitMs = 2000;

    @Min(value = 16, message = "Memory limit must be at least 16MB")
    @Max(value = 1024, message = "Memory limit must not exceed 1024MB")
    @Builder.Default
    private Integer memoryLimitMb = 256;

    @Builder.Default
    private ScoringRule scoringRule = ScoringRule.FULL_PASS;

    @Valid
    @Builder.Default
    private List<ProblemExampleDTO> examples = new ArrayList<>();

    @Builder.Default
    private Map<String, String> boilerplates = new HashMap<>();

    @Builder.Default
    private Map<String, String> solutions = new HashMap<>();
}
