package com.lms.codinglabs.modules.submission.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentDetailsDTO {
    private String studentName;
    private Long problemsSolved;
    private Long totalSubmissions;
    private LocalDateTime lastSubmission;
    private DifficultyBreakdownDTO difficultyBreakdown;
    private List<RecentSubmissionDTO> recentSubmissions;
}
