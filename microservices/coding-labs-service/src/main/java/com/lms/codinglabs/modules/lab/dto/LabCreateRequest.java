package com.lms.codinglabs.modules.lab.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabCreateRequest {

    @NotBlank(message = "Lab name is required")
    @Size(min = 3, max = 200, message = "Name must be between 3 and 200 characters")
    private String name;

    private String description;

    @NotBlank(message = "Batch ID is required")
    private String batchId;

    private String assignedBy;

    @NotNull(message = "Deadline is required")
    @Future(message = "Deadline must be in the future")
    private LocalDateTime deadline;

    private List<UUID> problemIds;
}
