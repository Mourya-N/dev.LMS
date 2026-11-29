package com.lms.codinglabs.modules.submission.service;

import com.lms.codinglabs.modules.submission.dto.JudgeResultDTO;
import com.lms.codinglabs.modules.submission.dto.RunRequest;
import com.lms.codinglabs.modules.submission.dto.RunResultDTO;
import com.lms.codinglabs.modules.problem.entity.TestCase;
import com.lms.codinglabs.shared.enums.Language;

import java.util.List;

/**
 * Abstraction over the Judge0 code execution API.
 */
public interface JudgeService {

    /**
     * Submits a single code snippet to Judge0 for a given stdin/expected output
     * and polls until a terminal status is reached.
     *
     * @return the final JudgeResultDTO
     */
    JudgeResultDTO executeOne(String code, Language language,
                               String stdin, String expectedOutput,
                               int timeLimitMs, int memoryLimitMb);

    /**
     * Runs code against all test cases and returns a list of results in the
     * same order as the test cases list.
     */
    List<JudgeResultDTO> executeAll(String code, Language language,
                                     List<TestCase> testCases,
                                     int timeLimitMs, int memoryLimitMb);

    /**
     * Quick run with custom stdin — no expected output comparison.
     * Used for the Run panel in the editor.
     */
    RunResultDTO quickRun(RunRequest request, int timeLimitMs, int memoryLimitMb);
}
