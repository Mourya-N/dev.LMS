package com.lms.codinglabs.modules.analytics.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class VerdictDistributionDTO {
    private Long accepted;
    private Long wrongAnswer;
    private Long timeLimitExceeded;
    private Long runtimeError;
    private Long compilationError;
    private Long total;
}
