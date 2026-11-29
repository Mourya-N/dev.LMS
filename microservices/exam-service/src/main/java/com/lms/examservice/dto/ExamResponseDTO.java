package com.lms.examservice.dto;

import com.lms.examservice.enums.ExamMode;
import com.lms.examservice.enums.ExamType;
import com.lms.examservice.enums.ExamVisibility;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
public class ExamResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String instructions;
    private ExamType type;
    private ExamMode examMode;
    private ExamVisibility visibility;
    private Integer totalMarks;
    private Integer xp;
    private Double passingPercentage;
    private boolean allowTabSwitching;
    private Integer tabSwitchLimit;
    private boolean proctoringEnabled;
    private boolean showReportsToStudent;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime dueDateTime;
    private Integer durationMinutes;
    private Integer maxAttempts;
    private boolean allowReattempt;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean paid;
    private String courseId;
    private String organizationId;

    private List<ExamQuestionResponseDTO> questions;
}
