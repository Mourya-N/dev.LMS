package com.lms.codinglabs.modules.submission.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DifficultyBreakdownDTO {
    private Long easySolved;
    private Long mediumSolved;
    private Long hardSolved;
}
