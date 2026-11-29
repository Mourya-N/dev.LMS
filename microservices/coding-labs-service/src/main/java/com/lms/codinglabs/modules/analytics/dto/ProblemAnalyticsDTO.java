package com.lms.codinglabs.modules.analytics.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import lombok.*;

import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemAnalyticsDTO {
    private UUID problemId;
    private String title;
    private Difficulty difficulty;
    private Long totalSubmissions;
    private Double passRate;
    private Double avgRuntimeMs;
}
