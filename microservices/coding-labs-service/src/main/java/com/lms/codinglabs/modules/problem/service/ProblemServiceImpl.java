package com.lms.codinglabs.modules.problem.service;

import com.lms.codinglabs.modules.problem.dto.*;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.modules.problem.entity.ProblemExample;
import com.lms.codinglabs.modules.problem.entity.TestCase;
import com.lms.codinglabs.modules.problem.mapper.ProblemMapper;
import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import com.lms.codinglabs.modules.problem.repository.TestCaseRepository;
import com.lms.codinglabs.modules.submission.repository.SubmissionRepository;
import com.lms.codinglabs.modules.lab.repository.LabProblemRepository;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.exception.ResourceNotFoundException;
import com.lms.codinglabs.shared.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProblemServiceImpl implements ProblemService {

    private static final int MAX_VISIBLE_TEST_CASES = 2;

    private final ProblemRepository problemRepository;
    private final TestCaseRepository testCaseRepository;
    private final SubmissionRepository submissionRepository;
    private final LabProblemRepository labProblemRepository;
    private final ProblemMapper problemMapper;

    // ─── Student APIs ──────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProblemSummaryDTO> getPublishedProblems(
            Difficulty difficulty, String tag, String language, String userId, Pageable pageable) {

        Page<Problem> page;

        if (language != null && !language.isBlank()) {
            page = problemRepository.findPublishedByLanguage(difficulty, language, pageable);
        } else {
            page = problemRepository.findPublishedProblems(difficulty, tag, pageable);
        }

        List<UUID> solvedIds = new ArrayList<>();
        List<UUID> attemptedIds = new ArrayList<>();
        if (userId != null && !userId.isBlank()) {
            solvedIds = submissionRepository.findSolvedProblemIdsByUserId(userId);
            attemptedIds = submissionRepository.findAttemptedProblemIdsByUserId(userId);
        }

        final List<UUID> finalSolved = solvedIds;
        final List<UUID> finalAttempted = attemptedIds;

        return PageResponse.from(page.map(problem -> {
            ProblemSummaryDTO dto = problemMapper.toSummaryDTO(problem);
            if (finalSolved.contains(problem.getId())) {
                dto.setUserStatus("solved");
            } else if (finalAttempted.contains(problem.getId())) {
                dto.setUserStatus("attempted");
            } else {
                dto.setUserStatus("unsolved");
            }
            return dto;
        }));
    }

    @Override
    @Transactional(readOnly = true)
    public ProblemDTO getProblemById(UUID problemId, boolean includeAllTestCases) {
        Problem problem = includeAllTestCases ? findOrThrow(problemId) : findPublishedOrThrow(problemId);
        ProblemDTO dto = problemMapper.toDTO(problem);
        if (includeAllTestCases) {
            dto.setVisibleTestCases(problemMapper.toTestCaseDTOList(problem.getTestCases()));
        }
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, String> getProblemSolution(UUID problemId, String userId, boolean isAdmin) {
        Problem problem = isAdmin ? findOrThrow(problemId) : findPublishedOrThrow(problemId);

        if (!isAdmin) {
            boolean hasSubmitted = submissionRepository.existsByUserIdAndProblemId(userId, problemId);
            if (!hasSubmitted) {
                throw new UnauthorizedException(
                        "You must submit at least one solution before viewing the editorial.");
            }
        }

        return problem.getSolutions();
    }

    // ─── Admin APIs ───────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProblemSummaryDTO> getAllProblems(
            ProblemStatus status, Difficulty difficulty, String search, Pageable pageable) {

        Page<Problem> page = problemRepository.findAllWithFilters(status, difficulty, search, pageable);
        return PageResponse.from(page.map(problemMapper::toSummaryDTO));
    }

    @Override
    public ProblemDTO createProblem(ProblemCreateRequest request) {
        Problem problem = problemMapper.toEntity(request);

        // Cascade examples manually since toEntity() ignores them
        if (request.getExamples() != null && !request.getExamples().isEmpty()) {
            List<ProblemExample> examples = buildExamples(request.getExamples(), problem);
            problem.getExamples().addAll(examples);
        }

        Problem saved = problemRepository.save(problem);
        log.info("Created problem '{}' with id={}", saved.getTitle(), saved.getId());
        return problemMapper.toDTO(saved);
    }

    @Override
    public ProblemDTO updateProblem(UUID problemId, ProblemUpdateRequest request) {
        Problem problem = findOrThrow(problemId);
        problemMapper.updateEntityFromRequest(request, problem);

        // Replace examples if provided
        if (request.getExamples() != null) {
            problem.getExamples().clear();
            List<ProblemExample> examples = buildExamples(request.getExamples(), problem);
            problem.getExamples().addAll(examples);
        }

        Problem saved = problemRepository.save(problem);
        log.info("Updated problem id={}", saved.getId());
        return problemMapper.toDTO(saved);
    }

    @Override
    public void deleteProblem(UUID problemId) {
        Problem problem = findOrThrow(problemId);
        // Delete dependent entities first to avoid foreign key constraint violations
        submissionRepository.deleteByProblemId(problemId);
        labProblemRepository.deleteByProblemId(problemId);
        
        problemRepository.delete(problem);
        log.info("Deleted problem id={}", problemId);
    }

    @Override
    public ProblemDTO updateProblemStatus(UUID problemId, ProblemStatus status) {
        Problem problem = findOrThrow(problemId);
        problem.setStatus(status);
        Problem saved = problemRepository.save(problem);
        log.info("Problem id={} status changed to {}", problemId, status);
        return problemMapper.toDTO(saved);
    }

    @Override
    public TestCaseDTO addTestCase(UUID problemId, TestCaseCreateRequest request) {
        Problem problem = findOrThrow(problemId);

        // Enforce max visible test cases limit
        if (Boolean.TRUE.equals(request.getIsVisible())) {
            long visibleCount = testCaseRepository.countByProblemIdAndIsVisible(problemId, true);
            if (visibleCount >= MAX_VISIBLE_TEST_CASES) {
                throw new IllegalStateException(
                        "Maximum of " + MAX_VISIBLE_TEST_CASES +
                                " visible test cases allowed per problem. " +
                                "Current count: " + visibleCount);
            }
        }

        TestCase testCase = TestCase.builder()
                .problem(problem)
                .input(request.getInput())
                .expectedOutput(request.getExpectedOutput())
                .isVisible(request.getIsVisible())
                .scoreWeight(request.getScoreWeight())
                .orderIndex(request.getOrderIndex())
                .build();

        TestCase saved = testCaseRepository.save(testCase);
        log.info("Added test case id={} to problem id={}", saved.getId(), problemId);
        return problemMapper.toTestCaseDTO(saved);
    }

    @Override
    public void deleteTestCase(UUID problemId, UUID testCaseId) {
        TestCase testCase = testCaseRepository.findById(testCaseId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "TestCase not found with id: " + testCaseId));

        if (!testCase.getProblem().getId().equals(problemId)) {
            throw new ResourceNotFoundException(
                    "TestCase id=" + testCaseId + " does not belong to problem id=" + problemId);
        }

        testCaseRepository.delete(testCase);
        log.info("Deleted test case id={} from problem id={}", testCaseId, problemId);
    }

    @Override
    public ProblemDTO updateSolutions(UUID problemId, SolutionUpdateRequest request) {
        Problem problem = findOrThrow(problemId);
        problem.setSolutions(request.getSolutions());
        Problem saved = problemRepository.save(problem);
        log.info("Updated solutions for problem id={}", problemId);
        return problemMapper.toDTO(saved);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Problem findOrThrow(UUID id) {
        return problemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Problem not found with id: " + id));
    }

    private Problem findPublishedOrThrow(UUID id) {
        Problem problem = findOrThrow(id);
        if (problem.getStatus() != ProblemStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Problem not found with id: " + id);
        }
        return problem;
    }

    private List<ProblemExample> buildExamples(List<ProblemExampleDTO> dtos, Problem problem) {
        List<ProblemExample> examples = new ArrayList<>();
        for (ProblemExampleDTO dto : dtos) {
            ProblemExample example = ProblemExample.builder()
                    .problem(problem)
                    .input(dto.getInput())
                    .output(dto.getOutput())
                    .explanation(dto.getExplanation())
                    .orderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : 0)
                    .build();
            examples.add(example);
        }
        return examples;
    }
}
