package com.lms.examservice.controller;

import com.lms.examservice.client.CodingLabClient;
import com.lms.examservice.dto.*;
import com.lms.examservice.model.CodingTestCase;
import com.lms.examservice.model.Question;
import com.lms.examservice.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
@Slf4j
public class ExamCodeRunController {

    private final QuestionRepository questionRepository;
    private final CodingLabClient codingLabClient;

    @PostMapping("/questions/{questionId}/run")
    @PreAuthorize("hasAnyRole('USER', 'SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CodeRunResponse> runExamCode(
            @PathVariable Long questionId,
            @RequestBody CodeRunRequest request) {

        log.info("Interactive exam code run request for questionId={} lang={}",
                questionId, request.getLanguage());

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found with id: " + questionId));

        List<CodingTestCase> testCases = question.getCodingTestCases();
        List<TestCaseResult> results = new ArrayList<>();

        // Map language string to coding-labs-service Language enum name
        String languageName = "PYTHON";
        if (request.getLanguage() != null) {
            languageName = switch (request.getLanguage().toLowerCase().trim()) {
                case "java" -> "JAVA";
                case "cpp", "c++" -> "CPP";
                case "c" -> "C";
                case "javascript", "js", "node" -> "JAVASCRIPT";
                case "typescript", "ts" -> "TYPESCRIPT";
                case "go", "golang" -> "GO";
                case "rust", "rs" -> "RUST";
                case "sql" -> "SQL";
                case "python", "python3", "py" -> "PYTHON";
                default -> "PYTHON";
            };
        }

        boolean allPassed = true;

        for (CodingTestCase tc : testCases) {
            PracticeRunRequest prReq = PracticeRunRequest.builder()
                    .code(request.getCode())
                    .language(languageName)
                    .stdin(tc.getInput())
                    .build();

            RunResultDTO runResult = null;
            String errorMsg = null;

            try {
                runResult = codingLabClient.practiceRun(prReq);
            } catch (Exception ex) {
                log.error("Failed to run code for questionId={} testcaseId={} via Feign: {}",
                        questionId, tc.getId(), ex.getMessage());
                errorMsg = "Code runner service exception: " + ex.getMessage();
            }

            boolean passed = false;
            String actual = "";
            String status = "Error";

            if (runResult != null) {
                actual = runResult.getOutput() != null ? runResult.getOutput() : "";
                errorMsg = runResult.getError();
                
                if (errorMsg == null || errorMsg.trim().isEmpty()) {
                    passed = normalizeOutput(actual).equals(normalizeOutput(tc.getExpectedOutput()));
                    status = passed ? "Passed" : "Failed";
                } else {
                    status = "Error";
                }
            } else if (errorMsg == null) {
                errorMsg = "Empty response from compilation service";
            }

            if (!passed) {
                allPassed = false;
            }

            results.add(TestCaseResult.builder()
                    .id(tc.getId())
                    .input(tc.getInput())
                    .expectedOutput(tc.getExpectedOutput())
                    .actualOutput(actual)
                    .error(errorMsg)
                    .passed(passed)
                    .status(status)
                    .runtimeMs(runResult != null ? runResult.getRuntimeMs() : null)
                    .build());
        }

        return ResponseEntity.ok(CodeRunResponse.builder()
                .allPassed(allPassed)
                .results(results)
                .build());
    }

    private String normalizeOutput(String s) {
        if (s == null) return "";
        return s.trim()
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .replaceAll("\\s+$", "");
    }
}
