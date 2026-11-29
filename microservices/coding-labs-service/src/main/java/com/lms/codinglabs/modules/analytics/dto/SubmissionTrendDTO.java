package com.lms.codinglabs.modules.analytics.dto;

import lombok.*;

import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SubmissionTrendDTO {
    private LocalDate date;
    private Long count;
    private Long accepted;
}
