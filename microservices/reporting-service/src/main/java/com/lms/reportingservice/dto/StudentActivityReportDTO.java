package com.lms.reportingservice.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentActivityReportDTO {
    private String profilePictureUrl;
    private String name;
    private String email;
    private String bio;
    private String mobile;
    private String collegeName;
    private String joinedDate;
    private List<EnrollmentReportItem> enrollments;
    private ActivityReportItem activity;
    private List<ExamReportItem> exams;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EnrollmentReportItem {
        private String courseName;
        private int progressPercentage;
        private String enrolledDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActivityReportItem {
        private int timeSpent;
        private int xpEarned;
        private int dailyAverageTime;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExamReportItem {
        private String examTitle;
        private String examType;
        private Double score;
        private String status;
    }
}
