package com.lms.codinglabs.modules.submission.service;

import com.lms.codinglabs.modules.submission.dto.*;
import com.lms.codinglabs.modules.problem.entity.TestCase;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.util.LanguageUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class JudgeServiceImpl implements JudgeService {

    private final WebClient judgeWebClient;

    @Value("${judge0.poll-interval-ms:1000}")
    private int pollIntervalMs;

    @Value("${judge0.max-poll-attempts:15}")
    private int maxPollAttempts;

    // ─── Judge0 status IDs ───────────────────────────────────────────────────
    // 1 = In Queue, 2 = Processing, 3 = Accepted, 4..= error states
    private static final int STATUS_IN_QUEUE   = 1;
    private static final int STATUS_PROCESSING = 2;

    // ─── Public API ──────────────────────────────────────────────────────────

    @Override
    public JudgeResultDTO executeOne(String code, Language language,
                                      String stdin, String expectedOutput,
                                      int timeLimitMs, int memoryLimitMb) {
        String token = submitToJudge(code, language, stdin, expectedOutput,
                timeLimitMs, memoryLimitMb);
        return pollForResult(token);
    }

    @Override
    public List<JudgeResultDTO> executeAll(String code, Language language,
                                            List<TestCase> testCases,
                                            int timeLimitMs, int memoryLimitMb) {
        List<String> tokens = new ArrayList<>();
        for (TestCase tc : testCases) {
            String token = submitToJudge(code, language,
                    tc.getInput(), tc.getExpectedOutput(),
                    timeLimitMs, memoryLimitMb);
            tokens.add(token);
        }

        List<JudgeResultDTO> results = new ArrayList<>();
        for (String token : tokens) {
            results.add(pollForResult(token));
        }
        return results;
    }

    @Override
    public RunResultDTO quickRun(RunRequest request,
                                  int timeLimitMs, int memoryLimitMb) {
        String token = submitToJudge(
                request.getCode(),
                request.getLanguage(),
                request.getStdin(),
                null,           // no expected output for quick run
                timeLimitMs, memoryLimitMb);

        JudgeResultDTO result = pollForResult(token);

        return RunResultDTO.builder()
                .output(result.getStdout())
                .error(buildErrorText(result))
                .runtimeMs(parseRuntimeMs(result.getTime()))
                .memoryKb(result.getMemory())
                .status(result.getStatus() != null
                        ? result.getStatus().getDescription() : "Unknown")
                .build();
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    /**
     * Posts code to Judge0 and returns the submission token.
     */
    private String submitToJudge(String code, Language language,
                                   String stdin, String expectedOutput,
                                   int timeLimitMs, int memoryLimitMb) {

        JudgeSubmissionRequest body = JudgeSubmissionRequest.builder()
                .sourceCode(code)
                .languageId(LanguageUtil.getJudgeLanguageId(language))
                .stdin(stdin)
                .expectedOutput(expectedOutput)
                .cpuTimeLimit(timeLimitMs / 1000.0)
                .memoryLimit(memoryLimitMb * 1024)  // MB → KB
                .build();

        Map<?, ?> response = judgeWebClient.post()
                .uri("/submissions?base64_encoded=false&wait=false")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(15))
                .block();

        if (response == null || !response.containsKey("token")) {
            throw new RuntimeException("Judge0 did not return a token");
        }
        return (String) response.get("token");
    }

    /**
     * Polls Judge0 until the submission reaches a terminal status.
     */
    private JudgeResultDTO pollForResult(String token) {
        for (int attempt = 0; attempt < maxPollAttempts; attempt++) {
            try {
                Thread.sleep(pollIntervalMs);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }

            JudgeResultDTO result = judgeWebClient.get()
                    .uri("/submissions/{token}?base64_encoded=false&fields=token,status,stdout,stderr,compile_output,time,memory",
                            token)
                    .retrieve()
                    .bodyToMono(JudgeResultDTO.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();

            if (result == null) continue;

            int statusId = result.getStatus() != null
                    ? result.getStatus().getId() : 0;

            if (statusId != STATUS_IN_QUEUE && statusId != STATUS_PROCESSING) {
                log.debug("Judge0 token={} finished with status={} attempt={}",
                        token, statusId, attempt + 1);
                return result;
            }
        }

        // Timeout fallback — return a synthetic TLE result
        JudgeResultDTO timeout = new JudgeResultDTO();
        JudgeResultDTO.StatusDTO st = new JudgeResultDTO.StatusDTO();
        st.setId(5);
        st.setDescription("Time Limit Exceeded");
        timeout.setStatus(st);
        return timeout;
    }

    /** Parses Judge0 time field (e.g. "0.123") to milliseconds. */
    private Integer parseRuntimeMs(String time) {
        if (time == null) return null;
        try {
            return (int) (Double.parseDouble(time) * 1000);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** Combines stderr and compile_output into a single error string. */
    private String buildErrorText(JudgeResultDTO result) {
        StringBuilder sb = new StringBuilder();
        if (result.getCompileOutput() != null) sb.append(result.getCompileOutput());
        if (result.getStderr() != null) {
            if (!sb.isEmpty()) sb.append("\n");
            sb.append(result.getStderr());
        }
        return sb.isEmpty() ? null : sb.toString();
    }
}
