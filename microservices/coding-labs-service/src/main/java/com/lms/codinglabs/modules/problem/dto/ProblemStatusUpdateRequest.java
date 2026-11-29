package com.lms.codinglabs.modules.problem.dto;

import com.lms.codinglabs.shared.enums.ProblemStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private ProblemStatus status;
}
