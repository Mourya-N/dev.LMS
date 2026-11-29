package com.lms.codinglabs.modules.submission.dto;

import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Verdict;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentSubmissionDTO {
    private String problemTitle;
    private Difficulty difficulty;
    private Verdict verdict;
    private LocalDateTime submittedAt;
    private Integer runtime;
    private Integer memory;
}
