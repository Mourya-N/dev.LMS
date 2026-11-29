package com.lms.codinglabs.modules.submission.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentPerformanceDTO {
    private String studentId;
    private String studentName;
    private Long problemsSolved;
    private Long totalSubmissions;
    private LocalDateTime lastSubmission;
}
