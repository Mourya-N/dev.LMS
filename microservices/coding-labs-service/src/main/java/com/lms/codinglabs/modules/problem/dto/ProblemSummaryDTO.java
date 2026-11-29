package com.lms.codinglabs.modules.problem.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import lombok.*;

import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemSummaryDTO {

    private UUID id;
    private String title;
    private Difficulty difficulty;
    private List<String> tags;
    private List<Language> allowedLanguages;
    private ProblemStatus status;
    private Double acceptanceRate;
    private Integer totalSubmissions;
    private Integer totalAccepted;
    private String userStatus; // "solved", "attempted", "unsolved"
}
