package com.lms.codinglabs.modules.problem.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemExampleDTO {

    private String input;
    private String output;
    private String explanation;
    private Integer orderIndex;
}
