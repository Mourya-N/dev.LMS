package com.lms.examservice.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProctoringReportDTO {
    private Long attemptId;
    private Long userId;
    private int tabSwitchCount;
    private int faceViolationCount;
    private int voiceViolationCount;
    private boolean terminated;
    private String terminationReason;
    private List<ProctoringLogEntryDTO> logs;

    @Data
    @Builder
    public static class ProctoringLogEntryDTO {
        private Long id;
        private String violationType;
        private String imageUrl;
        private LocalDateTime createdAt;
    }
}
