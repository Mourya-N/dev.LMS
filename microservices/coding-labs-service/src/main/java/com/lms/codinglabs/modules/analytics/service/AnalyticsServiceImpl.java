package com.lms.codinglabs.modules.analytics.service;

import com.lms.codinglabs.modules.analytics.dto.*;
import com.lms.codinglabs.modules.lab.repository.LabRepository;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import com.lms.codinglabs.modules.submission.repository.SubmissionRepository;
import com.lms.codinglabs.shared.enums.LabStatus;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.Verdict;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AnalyticsServiceImpl implements AnalyticsService {

    private final SubmissionRepository submissionRepository;
    private final ProblemRepository problemRepository;
    private final LabRepository labRepository;

    // ─── Dashboard summary ────────────────────────────────────────────────────

    @Override
    public AnalyticsSummaryDTO getDashboardSummary(Integer trendDays, String batchId) {
        // Build the aggregate map once per request — shared by stats, passRates, and problemAnalytics
        Map<UUID, long[]> statsMap = buildProblemStatsMap();

        return AnalyticsSummaryDTO.builder()
                .stats(getStats(batchId, statsMap))
                .passRates(getPassRates(statsMap))
                .verdictDistribution(getVerdictDistribution(null, null))
                .submissionTrend(getSubmissionTrend(trendDays != null ? trendDays : 30))
                .problemAnalytics(getProblemAnalytics(statsMap))
                .build();
    }

    // ─── Aggregate helper ─────────────────────────────────────────────────────

    /**
     * Executes a single GROUP BY query to compute total and accepted submission counts
     * for every problem that has at least one terminal submission.
     * Returns Map&lt;problemId, long[] { totalCount, acceptedCount }&gt;.
     *
     * This replaces the N+1 pattern (2 queries per problem) with a single round-trip.
     * PENDING submissions are excluded from all counts.
     */
    private Map<UUID, long[]> buildProblemStatsMap() {
        List<Object[]> rows = submissionRepository.aggregateStatsByProblem();
        Map<UUID, long[]> map = new HashMap<>(rows.size() * 2);
        for (Object[] row : rows) {
            UUID problemId = (UUID) row[0];
            long total    = ((Number) row[1]).longValue();
            long accepted = row[2] != null ? ((Number) row[2]).longValue() : 0L;
            map.put(problemId, new long[]{total, accepted});
        }
        return map;
    }

    // ─── Stat cards ───────────────────────────────────────────────────────────

    @Override
    public DashboardStatsDTO getStats(String batchId) {
        return getStats(batchId, buildProblemStatsMap());
    }

    private DashboardStatsDTO getStats(String batchId, Map<UUID, long[]> statsMap) {

        // Published problem count
        long publishedProblems = problemRepository
                .findAllWithFilters(ProblemStatus.PUBLISHED, null, null, Pageable.unpaged())
                .getTotalElements();

        // Submissions today (terminal only)
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd   = todayStart.plusDays(1);
        long submissionsToday = submissionRepository.countByDateRange(todayStart, todayEnd);

        // Active labs
        long activeLabs = labRepository.countByStatus(LabStatus.ACTIVE);

        // Distinct students who have at least one terminal submission
        long totalStudents = submissionRepository.countDistinctStudents();

        // All terminal submissions across the platform
        long totalSubmissions = submissionRepository.countTerminalSubmissions();

        // Average pass rate across all published problems (from aggregate map)
        List<Problem> published = problemRepository
                .findAllWithFilters(ProblemStatus.PUBLISHED, null, null, Pageable.unpaged())
                .getContent();

        double avgPassRate = 0.0;
        if (!published.isEmpty()) {
            double sum = 0.0;
            for (Problem p : published) {
                long[] counts = statsMap.get(p.getId());
                if (counts != null && counts[0] > 0) {
                    sum += (counts[1] * 100.0) / counts[0];
                }
            }
            avgPassRate = sum / published.size();
        }

        return DashboardStatsDTO.builder()
                .totalProblems(publishedProblems)
                .submissionsToday(submissionsToday)
                .activeLabs(activeLabs)
                .averagePassRate(Math.round(avgPassRate * 10.0) / 10.0)
                .totalStudents(totalStudents)
                .totalSubmissions(totalSubmissions)
                .build();
    }

    // ─── Pass rates ───────────────────────────────────────────────────────────

    @Override
    public List<ProblemPassRateDTO> getPassRates() {
        return getPassRates(buildProblemStatsMap());
    }

    private List<ProblemPassRateDTO> getPassRates(Map<UUID, long[]> statsMap) {
        return problemRepository
                .findAllWithFilters(ProblemStatus.PUBLISHED, null, null, Pageable.unpaged())
                .getContent()
                .stream()
                .map(p -> {
                    long[] counts = statsMap.getOrDefault(p.getId(), new long[]{0L, 0L});
                    long total    = counts[0];
                    long accepted = counts[1];
                    double passRate = total > 0 ? (accepted * 100.0) / total : 0.0;
                    return ProblemPassRateDTO.builder()
                            .problemId(p.getId())
                            .title(p.getTitle())
                            .difficulty(p.getDifficulty())
                            .totalSubmissions(total)
                            .totalAccepted(accepted)
                            .passRate(Math.round(passRate * 10.0) / 10.0)
                            .build();
                })
                // Ascending by passRate — lowest pass rate first (hardest problems at top)
                .sorted((a, b) -> Double.compare(a.getPassRate(), b.getPassRate()))
                .collect(Collectors.toList());
    }

    // ─── Verdict distribution ─────────────────────────────────────────────────

    @Override
    public VerdictDistributionDTO getVerdictDistribution(LocalDate from, LocalDate to) {
        // All counts already exclude PENDING via the repository query
        long accepted         = submissionRepository.countByVerdict(Verdict.ACCEPTED);
        long wrongAnswer      = submissionRepository.countByVerdict(Verdict.WRONG_ANSWER);
        long tle              = submissionRepository.countByVerdict(Verdict.TIME_LIMIT_EXCEEDED);
        long runtimeError     = submissionRepository.countByVerdict(Verdict.RUNTIME_ERROR);
        long compilationError = submissionRepository.countByVerdict(Verdict.COMPILATION_ERROR);

        return VerdictDistributionDTO.builder()
                .accepted(accepted)
                .wrongAnswer(wrongAnswer)
                .timeLimitExceeded(tle)
                .runtimeError(runtimeError)
                .compilationError(compilationError)
                .total(accepted + wrongAnswer + tle + runtimeError + compilationError)
                .build();
    }

    // ─── Submission trend ─────────────────────────────────────────────────────

    @Override
    public List<SubmissionTrendDTO> getSubmissionTrend(Integer days) {
        List<SubmissionTrendDTO> trend = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date      = today.minusDays(i);
            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end   = start.plusDays(1);

            // Both queries exclude PENDING via the repository query
            long count    = submissionRepository.countByDateRange(start, end);
            long accepted = submissionRepository.countByDateRangeAndVerdict(start, end, Verdict.ACCEPTED);

            trend.add(SubmissionTrendDTO.builder()
                    .date(date)
                    .count(count)
                    .accepted(accepted)
                    .build());
        }

        return trend;
    }

    // ─── Problem analytics table ──────────────────────────────────────────────

    @Override
    public List<ProblemAnalyticsDTO> getProblemAnalytics() {
        return getProblemAnalytics(buildProblemStatsMap());
    }

    private List<ProblemAnalyticsDTO> getProblemAnalytics(Map<UUID, long[]> statsMap) {
        return problemRepository
                .findAllWithFilters(ProblemStatus.PUBLISHED, null, null, Pageable.unpaged())
                .getContent()
                .stream()
                .map(p -> {
                    long[] counts = statsMap.getOrDefault(p.getId(), new long[]{0L, 0L});
                    long total    = counts[0];
                    long accepted = counts[1];
                    double passRate = total > 0 ? (accepted * 100.0) / total : 0.0;

                    Double avgRuntime = submissionRepository.avgRuntimeByProblem(p.getId());

                    return ProblemAnalyticsDTO.builder()
                            .problemId(p.getId())
                            .title(p.getTitle())
                            .difficulty(p.getDifficulty())
                            .totalSubmissions(total)
                            .passRate(Math.round(passRate * 10.0) / 10.0)
                            .avgRuntimeMs(avgRuntime != null ? Math.round(avgRuntime * 10.0) / 10.0 : 0.0)
                            .build();
                })
                .collect(Collectors.toList());
    }
}
