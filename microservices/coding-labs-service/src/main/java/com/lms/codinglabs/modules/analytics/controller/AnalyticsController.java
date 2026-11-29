package com.lms.codinglabs.modules.analytics.controller;

import com.lms.codinglabs.modules.analytics.dto.*;
import com.lms.codinglabs.modules.analytics.service.AnalyticsService;
import com.lms.codinglabs.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/admin/coding-labs/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    /**
     * GET /api/admin/coding-labs/analytics/dashboard
     * Single call — loads everything for the analytics page.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AnalyticsSummaryDTO>> getDashboard(
            @RequestParam(defaultValue = "30") Integer trendDays,
            @RequestParam(required = false) String batchId) {

        return ResponseEntity.ok(
                ApiResponse.success(analyticsService.getDashboardSummary(trendDays, batchId)));
    }

    /**
     * GET /api/admin/coding-labs/analytics/stats
     * Stat cards: totalProblems, submissionsToday, activeLabs, averagePassRate, etc.
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getStats(
            @RequestParam(required = false) String batchId) {

        return ResponseEntity.ok(ApiResponse.success(analyticsService.getStats(batchId)));
    }

    /**
     * GET /api/admin/coding-labs/analytics/pass-rates
     * Horizontal bar chart data — sorted ascending by passRate.
     */
    @GetMapping("/pass-rates")
    public ResponseEntity<ApiResponse<List<ProblemPassRateDTO>>> getPassRates() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getPassRates()));
    }

    /**
     * GET /api/admin/coding-labs/analytics/verdicts
     * Donut chart — verdict distribution counts.
     */
    @GetMapping("/verdicts")
    public ResponseEntity<ApiResponse<VerdictDistributionDTO>> getVerdictDistribution(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        return ResponseEntity.ok(
                ApiResponse.success(analyticsService.getVerdictDistribution(from, to)));
    }

    /**
     * GET /api/admin/coding-labs/analytics/trends
     * Line chart — one entry per day for the last N days.
     */
    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<List<SubmissionTrendDTO>>> getTrend(
            @RequestParam(defaultValue = "30") Integer days) {

        return ResponseEntity.ok(ApiResponse.success(analyticsService.getSubmissionTrend(days)));
    }

    /**
     * GET /api/admin/coding-labs/analytics/problems
     * Sortable analytics table — per-problem stats.
     */
    @GetMapping("/problems")
    public ResponseEntity<ApiResponse<List<ProblemAnalyticsDTO>>> getProblemAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getProblemAnalytics()));
    }
}
