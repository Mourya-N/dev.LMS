package com.lms.examservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamResultReportDTO {
    private Long examId;
    private Long userId;
    private Long attemptId;          // so admin can call /proctoring/report/{attemptId}
    private String studentName;
    private String studentEmail;
    private Double score;
    private Double percentage;
    private String status;
    private LocalDateTime submittedAt;
    // Proctoring summary
    private Integer tabSwitchCount;
    private Integer faceViolationCount;
    private Integer voiceViolationCount;
    private Boolean terminated;
    private String terminationReason;
}
