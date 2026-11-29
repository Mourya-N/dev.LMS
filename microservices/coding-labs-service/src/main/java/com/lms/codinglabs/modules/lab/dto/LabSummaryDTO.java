package com.lms.codinglabs.modules.lab.dto;

import com.lms.codinglabs.shared.enums.LabStatus;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabSummaryDTO {
    private UUID id;
    private String name;
    private String description;
    private String assignedBy;
    private String batchId;
    private LocalDateTime deadline;
    private LabStatus status;
    private Integer problemCount;
    private LocalDateTime createdAt;
}
