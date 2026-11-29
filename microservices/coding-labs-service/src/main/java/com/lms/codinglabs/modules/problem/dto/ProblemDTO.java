package com.lms.codinglabs.modules.problem.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.ScoringRule;
import lombok.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemDTO {

    private UUID id;
    private String title;
    private String description;
    private Difficulty difficulty;
    private List<String> tags;
    private List<String> constraints;
    private List<Language> allowedLanguages;
    private ProblemStatus status;
    private Integer timeLimitMs;
    private Integer memoryLimitMb;
    private ScoringRule scoringRule;
    private Double acceptanceRate;
    private Integer totalSubmissions;
    private Integer totalAccepted;

    // Boilerplates (language -> template code)
    private Map<String, String> boilerplates;

    // Visible test cases only (for student view)
    private List<TestCaseDTO> visibleTestCases;

    // Examples visible to all
    private List<ProblemExampleDTO> examples;
}
