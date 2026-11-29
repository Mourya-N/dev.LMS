package com.lms.codinglabs.modules.lab.dto;

import com.lms.codinglabs.shared.enums.LabStatus;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabProgressDTO {
    private UUID id;
    private String name;
    private String assignedBy;
    private LocalDateTime deadline;
    private LabStatus status;
    private Boolean isExpired;
    private Integer problemCount;
    private Integer problemsSolved;
    private Integer problemsAttempted;
    private Integer totalScore;
    private List<LabProblemDTO> problems;
}
