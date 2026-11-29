package com.lms.codinglabs.modules.problem.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.ScoringRule;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemUpdateRequest {

    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    private String description;

    private Difficulty difficulty;

    private List<Language> allowedLanguages;

    private List<String> tags;

    private List<String> constraints;

    private ProblemStatus status;

    @Min(value = 100, message = "Time limit must be at least 100ms")
    @Max(value = 10000, message = "Time limit must not exceed 10000ms")
    private Integer timeLimitMs;

    @Min(value = 16, message = "Memory limit must be at least 16MB")
    @Max(value = 1024, message = "Memory limit must not exceed 1024MB")
    private Integer memoryLimitMb;

    private ScoringRule scoringRule;

    @Valid
    private List<ProblemExampleDTO> examples;

    private Map<String, String> boilerplates;

    private Map<String, String> solutions;
}
