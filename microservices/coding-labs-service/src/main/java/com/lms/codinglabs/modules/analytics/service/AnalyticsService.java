package com.lms.codinglabs.modules.analytics.service;

import com.lms.codinglabs.modules.analytics.dto.*;

import java.time.LocalDate;
import java.util.List;

public interface AnalyticsService {

    /** Single call returning everything — used by dashboard on load. */
    AnalyticsSummaryDTO getDashboardSummary(Integer trendDays, String batchId);

    /** Summary stat cards. */
    DashboardStatsDTO getStats(String batchId);

    /** Pass-rate per problem, sorted ascending (hardest first). */
    List<ProblemPassRateDTO> getPassRates();

    /** Verdict distribution across all submissions (optional date range). */
    VerdictDistributionDTO getVerdictDistribution(LocalDate from, LocalDate to);

    /** Daily submission counts for the last N days. */
    List<SubmissionTrendDTO> getSubmissionTrend(Integer days);

    /** Per-problem analytics table. */
    List<ProblemAnalyticsDTO> getProblemAnalytics();
}
