package com.lms.codinglabs.modules.problem.dto;

import lombok.*;

import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestCaseDTO {

    private UUID id;
    private String input;
    private String expectedOutput;
    private Boolean isVisible;
    private Integer scoreWeight;
    private Integer orderIndex;
}
