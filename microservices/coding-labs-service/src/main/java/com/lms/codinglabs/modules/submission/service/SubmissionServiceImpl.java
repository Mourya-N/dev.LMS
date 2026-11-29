package com.lms.codinglabs.modules.submission.service;

import com.lms.codinglabs.modules.lab.entity.Lab;
import com.lms.codinglabs.modules.lab.repository.LabRepository;
import com.lms.codinglabs.modules.lab.service.LabService;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.modules.problem.entity.TestCase;
import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import com.lms.codinglabs.modules.submission.dto.*;
import com.lms.codinglabs.modules.submission.entity.Submission;
import com.lms.codinglabs.modules.submission.entity.TestCaseResult;
import com.lms.codinglabs.modules.submission.repository.SubmissionRepository;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.ScoringRule;
import com.lms.codinglabs.shared.enums.Verdict;
import com.lms.codinglabs.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubmissionServiceImpl implements SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final ProblemRepository problemRepository;
    private final LabRepository labRepository;
    private final LabService labService;
    private final JudgeService judgeService;
    private final SimpMessagingTemplate messagingTemplate;

    // ─── Run (no persistence) ────────────────────────────────────────────────

    @Override
    public RunResultDTO run(RunRequest request, String userId) {
        Problem problem = findProblem(request.getProblemId());

        log.info("Quick run by userId={} for problemId={} lang={}",
                userId, request.getProblemId(), request.getLanguage());

        return judgeService.quickRun(
                request,
                problem.getTimeLimitMs(),
                problem.getMemoryLimitMb());
    }

    // ─── Practice Run (no problem, no persistence) ───────────────────────────

    @Override
    public RunResultDTO practiceRun(PracticeRunRequest request, String userId) {
        // Use sane defaults: 5 seconds, 128 MB
        final int DEFAULT_TIME_LIMIT_MS  = 5000;
        final int DEFAULT_MEMORY_LIMIT_MB = 128;

        log.info("Practice run by userId={} lang={}", userId, request.getLanguage());

        // Reuse JudgeService via a lightweight RunRequest adapter
        RunRequest adapted = new RunRequest();
        adapted.setCode(request.getCode());
        adapted.setLanguage(request.getLanguage());
        adapted.setStdin(request.getStdin());
        // problemId stays null — quickRun does not use it
        adapted.setProblemId(null);

        return judgeService.quickRun(adapted, DEFAULT_TIME_LIMIT_MS, DEFAULT_MEMORY_LIMIT_MB);
    }

    // ─── Submit ──────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public SubmissionDTO submit(SubmissionRequest request,
                                 String userId, String studentName) {

        Problem problem = findProblem(request.getProblemId());

        Lab lab = null;
        if (request.getLabId() != null) {
            lab = labRepository.findById(request.getLabId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Lab", request.getLabId().toString()));
        }

        // Persist immediately with PENDING verdict
        Submission submission = Submission.builder()
                .userId(userId)
                .studentName(studentName)
                .problem(problem)
                .lab(lab)
                .code(request.getCode())
                .language(request.getLanguage())
                .verdict(Verdict.PENDING)
                .isLabSubmission(lab != null)
                .pasteDetected(request.isPasteDetected())
                .build();

        Submission saved = submissionRepository.save(submission);
        log.info("Submission created id={} userId={} problemId={}",
                saved.getId(), userId, problem.getId());

        // Pass only IDs to async method — avoids LazyInitializationException
        // when the HTTP session closes before the async thread reads lazy fields
        UUID labId = (lab != null) ? lab.getId() : null;
        executeAsync(saved.getId(), userId, problem.getId(), labId);

        return toDTO(saved);
    }

    // ─── Student queries ─────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<SubmissionDTO> getMySubmissions(UUID problemId, String userId) {
        return submissionRepository
                .findByUserIdAndProblemIdOrderByCreatedAtDesc(userId, problemId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubmissionDTO> getMyLabSubmissions(UUID labId, String userId) {
        return submissionRepository
                .findByUserIdAndLabIdOrderByCreatedAtDesc(userId, labId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ─── Admin query ─────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SubmissionDTO> getAllSubmissions(UUID labId, String userId,
                                                         String verdictStr,
                                                         Pageable pageable) {
        Verdict verdict = null;
        if (verdictStr != null && !verdictStr.isBlank()) {
            try {
                verdict = Verdict.valueOf(verdictStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                log.warn("Unknown verdict filter: {}", verdictStr);
            }
        }

        Page<Submission> page = submissionRepository
                .findAllWithFilters(labId, userId, verdict, pageable);

        return PageResponse.from(page.map(this::toDTO));
    }

    // ─── Async execution ─────────────────────────────────────────────────────

    @Async("submissionExecutor")
    public void executeAsync(UUID submissionId, String userId,
                              UUID problemId, UUID labId) {
        log.info("Starting async execution for submissionId={}", submissionId);

        // Load everything fresh from DB in the async thread's context
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission", submissionId.toString()));
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new ResourceNotFoundException("Problem", problemId.toString()));

        String code = submission.getCode();
        com.lms.codinglabs.shared.enums.Language language = submission.getLanguage();

        try {
            List<TestCase> testCases = problem.getTestCases();

            if (testCases == null || testCases.isEmpty()) {
                updateAndPush(submissionId, userId, Verdict.ACCEPTED,
                        100, 0, 0, null, labId, problemId);
                return;
            }

            List<JudgeResultDTO> results = judgeService.executeAll(
                    code, language, testCases,
                    problem.getTimeLimitMs(),
                    problem.getMemoryLimitMb());

            Verdict finalVerdict = computeVerdict(results);
            int score = computeScore(finalVerdict, problem.getScoringRule(), results, testCases);
            int runtimeMs = aggregateRuntime(results);
            int memoryKb = aggregateMemory(results);
            String errorOutput = buildErrorOutput(results, finalVerdict);

            // Populate testCaseResults with visibility sanitization
            List<TestCaseResult> tcResults = new java.util.ArrayList<>();
            for (int i = 0; i < testCases.size(); i++) {
                TestCase tc = testCases.get(i);
                JudgeResultDTO res = results.get(i);
                int statusId = res.getStatus() != null ? res.getStatus().getId() : 0;
                Verdict tcVerdict = mapStatusToVerdict(statusId);
                if (statusId == 3) {
                    tcVerdict = Verdict.ACCEPTED;
                }

                TestCaseResult.TestCaseResultBuilder builder = TestCaseResult.builder()
                        .index(i + 1)
                        .isVisible(Boolean.TRUE.equals(tc.getIsVisible()))
                        .verdict(tcVerdict.name())
                        .passed(tcVerdict == Verdict.ACCEPTED)
                        .runtimeMs(parseRuntimeMs(res.getTime()))
                        .memoryKb(res.getMemory());

                // Mask sensitive info for hidden testcases
                if (Boolean.TRUE.equals(tc.getIsVisible())) {
                    builder.input(tc.getInput())
                           .expectedOutput(tc.getExpectedOutput())
                           .actualOutput(res.getStdout());
                }

                tcResults.add(builder.build());
            }

            submission.setTestCaseResults(tcResults);

            updateAndPush(submissionId, userId, finalVerdict, score,
                    runtimeMs, memoryKb, errorOutput, labId, problemId);

        } catch (Exception e) {
            log.error("Async execution failed for submissionId={}", submissionId, e);
            updateAndPush(submissionId, userId, Verdict.RUNTIME_ERROR,
                    0, 0, 0, e.getMessage(), labId, problemId);
        }
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private Problem findProblem(UUID id) {
        return problemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Problem", id.toString()));
    }

    /**
     * Persists the final verdict and pushes the result over WebSocket.
     * Accepts only IDs — fetches entities fresh inside this method.
     */
    private void updateAndPush(UUID submissionId, String userId,
                                Verdict verdict, int score,
                                int runtimeMs, int memoryKb,
                                String errorOutput, UUID labId, UUID problemId) {

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission", submissionId.toString()));

        submission.setVerdict(verdict);
        submission.setScore(score);
        submission.setRuntimeMs(runtimeMs);
        submission.setMemoryKb(memoryKb);
        submission.setErrorOutput(errorOutput);
        submissionRepository.save(submission);

        // Update lab progress if this was a lab submission and verdict is ACCEPTED
        if (labId != null && verdict == Verdict.ACCEPTED) {
            try {
                labService.updateStudentProgress(labId, userId, problemId, score);
            } catch (Exception e) {
                log.warn("Failed to update lab progress: {}", e.getMessage());
            }
        }

        // Push result via WebSocket to /topic/submissions/{userId}
        SubmissionDTO dto = toDTO(submission);
        messagingTemplate.convertAndSend("/topic/submissions/" + userId, dto);
        log.info("Pushed result to WebSocket: submissionId={} verdict={}", submissionId, verdict);
    }

    /** Derives a final verdict from all test-case results. */
    private Verdict computeVerdict(List<JudgeResultDTO> results) {
        for (JudgeResultDTO r : results) {
            int statusId = r.getStatus() != null ? r.getStatus().getId() : 0;
            if (statusId != 3) { // 3 = Accepted
                return mapStatusToVerdict(statusId);
            }
        }
        return Verdict.ACCEPTED;
    }

    /**
     * Maps Judge0 v1.13 status IDs to internal Verdict enum.
     *
     * Judge0 status reference:
     *  1  = In Queue
     *  2  = Processing
     *  3  = Accepted
     *  4  = Wrong Answer
     *  5  = Time Limit Exceeded
     *  6  = Compilation Error
     *  7  = Runtime Error (SIGSEGV)
     *  8  = Runtime Error (SIGFPE)
     *  9  = Runtime Error (SIGABRT)
     *  10 = Runtime Error (NZEC)
     *  11 = Runtime Error (Other)
     *  12 = Internal Error
     *  13 = Exec Format Error
     *  14 = Memory Limit Exceeded
     */
    private Verdict mapStatusToVerdict(int statusId) {
        return switch (statusId) {
            case 3  -> Verdict.ACCEPTED;
            case 4  -> Verdict.WRONG_ANSWER;
            case 5  -> Verdict.TIME_LIMIT_EXCEEDED;
            case 6  -> Verdict.COMPILATION_ERROR;
            case 7, 8, 9, 10, 11, 13 -> Verdict.RUNTIME_ERROR;
            case 14 -> Verdict.MEMORY_LIMIT_EXCEEDED;
            default -> Verdict.RUNTIME_ERROR;
        };
    }

    private int computeScore(Verdict verdict, ScoringRule rule,
                              List<JudgeResultDTO> results,
                              List<TestCase> testCases) {
        if (verdict == Verdict.ACCEPTED) return 100;
        if (rule == ScoringRule.PARTIAL_CREDIT) {
            long passed = results.stream()
                    .filter(r -> r.getStatus() != null && r.getStatus().getId() == 3)
                    .count();
            if (testCases.isEmpty()) return 0;
            return (int) ((passed * 100L) / testCases.size());
        }
        return 0; // FULL_PASS — all or nothing
    }

    private int parseRuntimeMs(String timeStr) {
        if (timeStr == null) return 0;
        try {
            return (int) (Double.parseDouble(timeStr) * 1000);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private int aggregateRuntime(List<JudgeResultDTO> results) {
        return results.stream()
                .mapToInt(r -> parseRuntimeMs(r.getTime()))
                .max().orElse(0);
    }

    private int aggregateMemory(List<JudgeResultDTO> results) {
        return results.stream()
                .mapToInt(r -> r.getMemory() != null ? r.getMemory() : 0)
                .max().orElse(0);
    }

    private String buildErrorOutput(List<JudgeResultDTO> results, Verdict verdict) {
        if (verdict == Verdict.ACCEPTED) return null;
        for (JudgeResultDTO r : results) {
            if (r.getCompileOutput() != null) return r.getCompileOutput();
            if (r.getStderr() != null)        return r.getStderr();
        }
        return null;
    }

    // ─── DTO mapping ─────────────────────────────────────────────────────────

    private SubmissionDTO toDTO(Submission s) {
        return SubmissionDTO.builder()
                .id(s.getId())
                .problemId(s.getProblem() != null ? s.getProblem().getId() : null)
                .problemTitle(s.getProblem() != null ? s.getProblem().getTitle() : null)
                .labId(s.getLab() != null ? s.getLab().getId() : null)
                .userId(s.getUserId())
                .studentName(s.getStudentName())
                .language(s.getLanguage())
                .verdict(s.getVerdict())
                .score(s.getScore())
                .runtimeMs(s.getRuntimeMs())
                .memoryKb(s.getMemoryKb())
                .isLabSubmission(s.getIsLabSubmission())
                .pasteDetected(s.getPasteDetected())
                .errorOutput(s.getErrorOutput())
                .code(s.getCode())
                .createdAt(s.getCreatedAt())
                .testCaseResults(s.getTestCaseResults())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public StudentPerformanceListResponse getStudentPerformanceList(String search, Pageable pageable, String orgId) {
        String searchParam = (search == null || search.trim().isEmpty()) ? null : search.trim();
        Page<Object[]> page = submissionRepository.findStudentPerformanceRaw(searchParam, orgId, pageable);

        List<StudentPerformanceDTO> content = page.getContent().stream()
                .map(row -> {
                    String studentId = (String) row[0];
                    String studentName = (String) row[1];
                    Long problemsSolved = row[2] != null ? (Long) row[2] : 0L;
                    Long totalSubmissions = row[3] != null ? (Long) row[3] : 0L;
                    java.time.LocalDateTime lastSubmission = row[4] != null ? (java.time.LocalDateTime) row[4] : null;

                    return StudentPerformanceDTO.builder()
                            .studentId(studentId)
                            .studentName(studentName)
                            .problemsSolved(problemsSolved)
                            .totalSubmissions(totalSubmissions)
                            .lastSubmission(lastSubmission)
                            .build();
                })
                .collect(Collectors.toList());

        return StudentPerformanceListResponse.builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public StudentDetailsDTO getStudentPerformanceDetails(String studentId, String orgId) {
        List<Object[]> statsList = submissionRepository.getStudentStats(studentId, orgId);
        if (statsList.isEmpty()) {
            throw new ResourceNotFoundException("Student Performance Details", studentId);
        }

        Object[] stats = statsList.get(0);
        String studentName = (String) stats[0];
        Long problemsSolved = stats[1] != null ? (Long) stats[1] : 0L;
        Long totalSubmissions = stats[2] != null ? (Long) stats[2] : 0L;
        java.time.LocalDateTime lastSubmission = stats[3] != null ? (java.time.LocalDateTime) stats[3] : null;

        // Fetch difficulty breakdown
        List<Object[]> breakdownRaw = submissionRepository.getDifficultyBreakdownRaw(studentId, orgId);
        long easySolved = 0L;
        long mediumSolved = 0L;
        long hardSolved = 0L;
        for (Object[] row : breakdownRaw) {
            com.lms.codinglabs.shared.enums.Difficulty diff = (com.lms.codinglabs.shared.enums.Difficulty) row[0];
            Long count = row[1] != null ? (Long) row[1] : 0L;
            if (diff == com.lms.codinglabs.shared.enums.Difficulty.EASY) {
                easySolved = count;
            } else if (diff == com.lms.codinglabs.shared.enums.Difficulty.MEDIUM) {
                mediumSolved = count;
            } else if (diff == com.lms.codinglabs.shared.enums.Difficulty.HARD) {
                hardSolved = count;
            }
        }

        DifficultyBreakdownDTO breakdown = DifficultyBreakdownDTO.builder()
                .easySolved(easySolved)
                .mediumSolved(mediumSolved)
                .hardSolved(hardSolved)
                .build();

        // Fetch recent submissions
        List<Object[]> submissionsRaw = submissionRepository.findRecentSubmissionsRaw(studentId, orgId);
        List<RecentSubmissionDTO> recentSubmissions = submissionsRaw.stream()
                .map(row -> {
                    String title = (String) row[0];
                    com.lms.codinglabs.shared.enums.Difficulty difficulty = (com.lms.codinglabs.shared.enums.Difficulty) row[1];
                    com.lms.codinglabs.shared.enums.Verdict verdict = (com.lms.codinglabs.shared.enums.Verdict) row[2];
                    java.time.LocalDateTime submittedAt = (java.time.LocalDateTime) row[3];
                    Integer runtime = row[4] != null ? (Integer) row[4] : null;
                    Integer memory = row[5] != null ? (Integer) row[5] : null;

                    return RecentSubmissionDTO.builder()
                            .problemTitle(title)
                            .difficulty(difficulty)
                            .verdict(verdict)
                            .submittedAt(submittedAt)
                            .runtime(runtime)
                            .memory(memory)
                            .build();
                })
                .collect(Collectors.toList());

        return StudentDetailsDTO.builder()
                .studentName(studentName)
                .problemsSolved(problemsSolved)
                .totalSubmissions(totalSubmissions)
                .lastSubmission(lastSubmission)
                .difficultyBreakdown(breakdown)
                .recentSubmissions(recentSubmissions)
                .build();
    }
}

