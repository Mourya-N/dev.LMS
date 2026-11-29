package com.lms.codinglabs.modules.lab.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import lombok.*;
import java.util.List;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabProblemDTO {
    private UUID labProblemId;
    private UUID problemId;
    private String title;
    private Difficulty difficulty;
    private List<String> tags;
    private Integer orderIndex;
    private Boolean solved;
    private Boolean attempted;
}
