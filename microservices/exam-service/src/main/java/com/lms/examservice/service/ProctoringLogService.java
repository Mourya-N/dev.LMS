package com.lms.examservice.service;

import com.lms.examservice.dto.ProctoringLogRequestDTO;
import com.lms.examservice.dto.ProctoringReportDTO;
import com.lms.examservice.model.ExamAttempt;
import com.lms.examservice.model.ExamProctoringLog;
import com.lms.examservice.repository.ExamAttemptRepository;
import com.lms.examservice.repository.ExamProctoringLogRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProctoringLogService {

    private final ExamAttemptRepository examAttemptRepository;
    private final ExamProctoringLogRepository proctoringLogRepository;

    /**
     * Records a single proctoring violation event (tab switch, voice, face/phone detection).
     * Also updates the running violation counters on the attempt and marks it terminated if needed.
     */
    @Transactional
    public void logViolation(ProctoringLogRequestDTO dto) {
        ExamAttempt attempt = examAttemptRepository.findById(dto.getExamAttemptId())
                .orElseThrow(() -> new EntityNotFoundException("Exam attempt not found: " + dto.getExamAttemptId()));

        // Save the proctoring log entry
        if (dto.getViolationType() != null) {
            ExamProctoringLog log = ExamProctoringLog.builder()
                    .examAttempt(attempt)
                    .violationType(dto.getViolationType())
                    .imageUrl(dto.getImageUrl())
                    .build();
            proctoringLogRepository.save(log);
        }

        // Update counters if provided
        if (dto.getTabSwitchCount() != null) {
            attempt.setTabSwitchCount(dto.getTabSwitchCount());
        }
        if (dto.getFaceViolationCount() != null) {
            attempt.setFaceViolationCount(dto.getFaceViolationCount());
        }
        if (dto.getVoiceViolationCount() != null) {
            attempt.setVoiceViolationCount(dto.getVoiceViolationCount());
        }
        if (Boolean.TRUE.equals(dto.getTerminated())) {
            attempt.setTerminated(true);
            attempt.setTerminationReason(dto.getTerminationReason());
        }

        examAttemptRepository.save(attempt);
    }

    /**
     * Returns a full proctoring report for a given attempt, including all log entries.
     */
    public ProctoringReportDTO getReport(Long attemptId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new EntityNotFoundException("Exam attempt not found: " + attemptId));

        List<ExamProctoringLog> logs = proctoringLogRepository.findByExamAttemptId(attemptId);

        List<ProctoringReportDTO.ProctoringLogEntryDTO> logEntries = logs.stream()
                .map(l -> ProctoringReportDTO.ProctoringLogEntryDTO.builder()
                        .id(l.getId())
                        .violationType(l.getViolationType())
                        .imageUrl(l.getImageUrl())
                        .createdAt(l.getCreatedAt())
                        .build())
                .toList();

        return ProctoringReportDTO.builder()
                .attemptId(attempt.getId())
                .userId(attempt.getUserId())
                .tabSwitchCount(attempt.getTabSwitchCount())
                .faceViolationCount(attempt.getFaceViolationCount())
                .voiceViolationCount(attempt.getVoiceViolationCount())
                .terminated(attempt.isTerminated())
                .terminationReason(attempt.getTerminationReason())
                .logs(logEntries)
                .build();
    }
}
