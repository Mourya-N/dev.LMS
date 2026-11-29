package com.lms.codinglabs.modules.lab.dto;

import com.lms.codinglabs.shared.enums.LabStatus;
import lombok.*;
import java.time.LocalDateTime;
import java.util.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabDTO {
    private UUID id;
    private String name;
    private String description;
    private String assignedBy;
    private String batchId;
    private LocalDateTime deadline;
    private LabStatus status;
    private List<LabProblemDTO> problems;
    private Integer problemCount;
    private LocalDateTime createdAt;
}
