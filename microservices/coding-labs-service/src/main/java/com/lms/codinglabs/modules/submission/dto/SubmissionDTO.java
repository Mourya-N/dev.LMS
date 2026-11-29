package com.lms.codinglabs.modules.submission.dto;

import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.Verdict;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;
import com.lms.codinglabs.modules.submission.entity.TestCaseResult;

/** Returned to the frontend after a submission is created or queried. */
@Data
@Builder
public class SubmissionDTO {

    private UUID id;
    private UUID problemId;
    private String problemTitle;
    private UUID labId;
    private String userId;
    private String studentName;
    private Language language;
    private Verdict verdict;
    private Integer score;
    private Integer runtimeMs;
    private Integer memoryKb;
    private Boolean isLabSubmission;
    private Boolean pasteDetected;
    private String errorOutput;
    private String code;
    private LocalDateTime createdAt;
    private List<TestCaseResult> testCaseResults;
}
