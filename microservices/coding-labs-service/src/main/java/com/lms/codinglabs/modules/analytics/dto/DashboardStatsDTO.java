package com.lms.codinglabs.modules.analytics.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardStatsDTO {
    private Long totalProblems;
    private Long submissionsToday;
    private Long activeLabs;
    private Double averagePassRate;
    private Long totalStudents;
    private Long totalSubmissions;
}
