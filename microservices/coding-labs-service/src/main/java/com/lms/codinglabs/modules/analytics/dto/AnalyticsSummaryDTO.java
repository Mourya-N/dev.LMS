package com.lms.codinglabs.modules.analytics.dto;

import lombok.*;

import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AnalyticsSummaryDTO {
    private DashboardStatsDTO stats;
    private List<ProblemPassRateDTO> passRates;
    private VerdictDistributionDTO verdictDistribution;
    private List<SubmissionTrendDTO> submissionTrend;
    private List<ProblemAnalyticsDTO> problemAnalytics;
}
