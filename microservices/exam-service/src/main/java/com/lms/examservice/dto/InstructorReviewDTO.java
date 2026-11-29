package com.lms.examservice.dto;

import lombok.Data;

@Data
public class InstructorReviewDTO {
    private Long questionAttemptId;
    private Double instructorMarks;
    private String instructorFeedback;
}

