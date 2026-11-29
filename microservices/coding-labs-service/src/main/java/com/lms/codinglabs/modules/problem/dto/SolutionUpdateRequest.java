package com.lms.codinglabs.modules.problem.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.HashMap;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SolutionUpdateRequest {

    @NotEmpty(message = "Solutions map must not be empty")
    @Builder.Default
    private Map<String, String> solutions = new HashMap<>();
}
