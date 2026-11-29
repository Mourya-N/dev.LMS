package com.lms.codinglabs.modules.lab.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;
import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ReorderLabProblemsRequest {
    @NotEmpty(message = "Problem IDs cannot be empty")
    private List<UUID> orderedProblemIds;
}
