package com.lms.codinglabs.modules.lab.service;

import com.lms.codinglabs.modules.lab.dto.*;
import com.lms.codinglabs.modules.lab.entity.*;
import com.lms.codinglabs.modules.lab.mapper.LabMapper;
import com.lms.codinglabs.modules.lab.repository.*;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import com.lms.codinglabs.modules.submission.repository.SubmissionRepository;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.enums.LabStatus;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.Verdict;
import com.lms.codinglabs.shared.exception.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class LabServiceImpl implements LabService {

    private final LabRepository labRepository;
    private final LabProblemRepository labProblemRepository;
    private final LabEnrollmentRepository labEnrollmentRepository;
    private final ProblemRepository problemRepository;
    private final SubmissionRepository submissionRepository;
    private final LabMapper labMapper;

    // ─── Student ─────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<LabProgressDTO> getLabsForStudent(
            String userId, String batchId) {

        List<Lab> labs = labRepository.findByBatchId(batchId);

        return labs.stream()
            .map(lab -> buildLabProgressDTO(lab, userId))
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public LabProgressDTO getLabProgress(UUID labId, String userId) {
        Lab lab = findLabById(labId);

        // Auto-enroll student if not already enrolled
        if (!labEnrollmentRepository.existsByLabIdAndUserId(labId, userId)) {
            LabEnrollment enrollment = LabEnrollment.builder()
                .lab(lab)
                .userId(userId)
                .batchId(lab.getBatchId())
                .problemsCompleted(0)
                .totalScore(0)
                .build();
            labEnrollmentRepository.save(enrollment);
        }

        return buildLabProgressDTO(lab, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isLabActive(UUID labId) {
        Lab lab = findLabById(labId);
        return lab.getStatus() == LabStatus.ACTIVE
            && lab.getDeadline().isAfter(LocalDateTime.now());
    }

    // ─── Admin ────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PageResponse<LabSummaryDTO> getAllLabs(
            String search, Pageable pageable) {

        Page<Lab> page = labRepository.findAllWithSearch(search, pageable);
        return PageResponse.from(page.map(labMapper::toSummaryDTO));
    }

    @Override
    @Transactional(readOnly = true)
    public LabDTO getLabById(UUID id) {
        Lab lab = findLabById(id);
        return buildLabDTO(lab, null);
    }

    @Override
    public LabDTO createLab(LabCreateRequest request, String createdBy) {
        log.info("Creating lab: {}", request.getName());

        Lab lab = labMapper.toEntity(request);
        lab.setAssignedBy(createdBy);
        lab.setStatus(computeStatus(request.getDeadline()));

        Lab saved = labRepository.save(lab);

        // Add problems if provided
        if (request.getProblemIds() != null
                && !request.getProblemIds().isEmpty()) {
            addProblemsToLabInternal(saved, request.getProblemIds());
        }

        log.info("Lab created with id: {}", saved.getId());
        return buildLabDTO(saved, null);
    }

    @Override
    public LabDTO updateLab(UUID id, LabUpdateRequest request) {
        Lab lab = findLabById(id);
        labMapper.updateEntityFromRequest(request, lab);

        if (request.getDeadline() != null) {
            lab.setStatus(computeStatus(request.getDeadline()));
        }

        if (request.getProblemIds() != null) {
            // Replace all problems
            labProblemRepository.deleteAll(
                labProblemRepository.findByLabIdOrderByOrderIndexAsc(id));
            addProblemsToLabInternal(lab, request.getProblemIds());
        }

        return buildLabDTO(labRepository.save(lab), null);
    }

    @Override
    public void deleteLab(UUID id) {
        Lab lab = findLabById(id);
        labRepository.delete(lab);
        log.info("Lab deleted: {}", id);
    }

    @Override
    public LabDTO addProblemsToLab(UUID labId,
                                    AddProblemsToLabRequest request) {
        Lab lab = findLabById(labId);
        addProblemsToLabInternal(lab, request.getProblemIds());
        return buildLabDTO(lab, null);
    }

    @Override
    public void removeProblemFromLab(UUID labId, UUID problemId) {
        if (!labProblemRepository.existsByLabIdAndProblemId(labId, problemId)) {
            throw new ResourceNotFoundException(
                "Problem not found in lab");
        }
        labProblemRepository.deleteByLabIdAndProblemId(labId, problemId);
        reindexLabProblems(labId);
    }

    @Override
    public LabDTO reorderLabProblems(UUID labId,
                                      ReorderLabProblemsRequest request) {
        Lab lab = findLabById(labId);
        List<LabProblem> labProblems =
            labProblemRepository.findByLabIdOrderByOrderIndexAsc(labId);

        Map<UUID, LabProblem> problemMap = labProblems.stream()
            .collect(Collectors.toMap(
                lp -> lp.getProblem().getId(), lp -> lp));

        List<UUID> ordered = request.getOrderedProblemIds();
        for (int i = 0; i < ordered.size(); i++) {
            LabProblem lp = problemMap.get(ordered.get(i));
            if (lp != null) {
                lp.setOrderIndex(i);
                labProblemRepository.save(lp);
            }
        }

        return buildLabDTO(lab, null);
    }

    @Override
    public void updateStudentProgress(UUID labId, String userId,
                                       UUID problemId, Integer score) {
        labEnrollmentRepository
            .findByLabIdAndUserId(labId, userId)
            .ifPresent(enrollment -> {
                // Check if this problem was already solved
                boolean alreadySolved = submissionRepository
                    .existsByUserIdAndProblemIdAndLabIdAndVerdict(
                        userId, problemId, labId, Verdict.ACCEPTED);

                if (!alreadySolved) {
                    enrollment.setProblemsCompleted(
                        enrollment.getProblemsCompleted() + 1);
                    enrollment.setTotalScore(
                        enrollment.getTotalScore() + score);
                    labEnrollmentRepository.save(enrollment);
                }
            });
    }

    // ─── Private Helpers ─────────────────────────────────────────────────────

    private Lab findLabById(UUID id) {
        return labRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Lab", id.toString()));
    }

    private LabStatus computeStatus(LocalDateTime deadline) {
        LocalDateTime now = LocalDateTime.now();
        if (deadline.isBefore(now)) return LabStatus.ENDED;
        return LabStatus.ACTIVE;
    }

    private void addProblemsToLabInternal(Lab lab,
                                           List<UUID> problemIds) {
        int currentMax = labProblemRepository
            .findByLabIdOrderByOrderIndexAsc(lab.getId())
            .stream()
            .mapToInt(LabProblem::getOrderIndex)
            .max()
            .orElse(-1);

        for (int i = 0; i < problemIds.size(); i++) {
            UUID problemId = problemIds.get(i);

            // Skip if already in lab
            if (labProblemRepository.existsByLabIdAndProblemId(
                    lab.getId(), problemId)) {
                continue;
            }

            Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Problem", problemId.toString()));

            if (problem.getStatus() != ProblemStatus.PUBLISHED) {
                throw new IllegalStateException(
                    "Only published problems can be added to a lab");
            }

            LabProblem labProblem = LabProblem.builder()
                .lab(lab)
                .problem(problem)
                .orderIndex(currentMax + 1 + i)
                .build();

            labProblemRepository.save(labProblem);
        }
    }

    private void reindexLabProblems(UUID labId) {
        List<LabProblem> problems =
            labProblemRepository.findByLabIdOrderByOrderIndexAsc(labId);
        for (int i = 0; i < problems.size(); i++) {
            problems.get(i).setOrderIndex(i);
            labProblemRepository.save(problems.get(i));
        }
    }

    private LabProgressDTO buildLabProgressDTO(Lab lab, String userId) {
        List<LabProblem> labProblems =
            labProblemRepository.findByLabIdOrderByOrderIndexAsc(lab.getId());

        boolean isExpired =
            lab.getDeadline().isBefore(LocalDateTime.now());

        // Get student submission data if userId is provided
        Set<UUID> solvedProblemIds = new HashSet<>();
        Set<UUID> attemptedProblemIds = new HashSet<>();

        if (userId != null) {
            labProblems.forEach(lp -> {
                UUID problemId = lp.getProblem().getId();
                boolean solved = submissionRepository
                    .existsByUserIdAndProblemIdAndLabIdAndVerdict(
                        userId, problemId, lab.getId(), Verdict.ACCEPTED);
                boolean attempted = submissionRepository
                    .existsByUserIdAndProblemIdAndLabId(
                        userId, problemId, lab.getId());
                if (solved) solvedProblemIds.add(problemId);
                else if (attempted) attemptedProblemIds.add(problemId);
            });
        }

        List<LabProblemDTO> problemDTOs = labProblems.stream()
            .map(lp -> LabProblemDTO.builder()
                .labProblemId(lp.getId())
                .problemId(lp.getProblem().getId())
                .title(lp.getProblem().getTitle())
                .difficulty(lp.getProblem().getDifficulty())
                .tags(lp.getProblem().getTags())
                .orderIndex(lp.getOrderIndex())
                .solved(solvedProblemIds.contains(lp.getProblem().getId()))
                .attempted(attemptedProblemIds.contains(
                    lp.getProblem().getId()))
                .build())
            .collect(Collectors.toList());

        Optional<LabEnrollment> enrollment = userId != null
            ? labEnrollmentRepository.findByLabIdAndUserId(
                lab.getId(), userId)
            : Optional.empty();

        return LabProgressDTO.builder()
            .id(lab.getId())
            .name(lab.getName())
            .assignedBy(lab.getAssignedBy())
            .deadline(lab.getDeadline())
            .status(isExpired ? LabStatus.ENDED : lab.getStatus())
            .isExpired(isExpired)
            .problemCount(labProblems.size())
            .problemsSolved(solvedProblemIds.size())
            .problemsAttempted(attemptedProblemIds.size())
            .totalScore(enrollment.map(LabEnrollment::getTotalScore)
                .orElse(0))
            .problems(problemDTOs)
            .build();
    }

    private LabDTO buildLabDTO(Lab lab, String userId) {
        List<LabProblem> labProblems =
            labProblemRepository.findByLabIdOrderByOrderIndexAsc(lab.getId());

        List<LabProblemDTO> problemDTOs = labProblems.stream()
            .map(lp -> LabProblemDTO.builder()
                .labProblemId(lp.getId())
                .problemId(lp.getProblem().getId())
                .title(lp.getProblem().getTitle())
                .difficulty(lp.getProblem().getDifficulty())
                .tags(lp.getProblem().getTags())
                .orderIndex(lp.getOrderIndex())
                .solved(false)
                .attempted(false)
                .build())
            .collect(Collectors.toList());

        LabDTO dto = labMapper.toDTO(lab);
        dto.setProblems(problemDTOs);
        return dto;
    }
}
