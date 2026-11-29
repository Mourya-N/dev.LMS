package com.lms.codinglabs.modules.lab.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabUpdateRequest {
    private String name;
    private String description;
    private String batchId;
    private LocalDateTime deadline;
    private List<UUID> problemIds;
}
