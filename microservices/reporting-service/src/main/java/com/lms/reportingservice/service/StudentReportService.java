package com.lms.reportingservice.service;

import com.lms.reportingservice.client.*;
import com.lms.reportingservice.dto.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class StudentReportService {

    private final UserClient userClient;
    private final EnrollmentClient enrollmentClient;
    private final CourseClient courseClient;
    private final ProgressClient progressClient;
    private final ExamClient examClient;

    public StudentActivityReportDTO getStudentActivityReport(Long studentId) {
        log.info("Generating student activity report for student ID: {}", studentId);

        // 1. Fetch Student profile from user-service
        UserResponseDTO userResponse = null;
        try {
            userResponse = userClient.getUserById(studentId);
        } catch (Exception e) {
            log.error("Failed to fetch user with ID {} from user-service: {}", studentId, e.getMessage());
            return null;
        }

        if (userResponse == null) {
            log.warn("UserResponseDTO is null for student ID: {}", studentId);
            return null;
        }

        // 2. Fetch Enrollments from enrollment-service
        List<EnrollmentResponseDTO> enrollments = Collections.emptyList();
        try {
            enrollments = enrollmentClient.getUserEnrollments(studentId);
        } catch (Exception e) {
            log.error("Failed to fetch enrollments for student ID {} from enrollment-service: {}", studentId, e.getMessage());
        }

        // 3. For each enrollment, fetch Course details and Progress
        List<StudentActivityReportDTO.EnrollmentReportItem> enrollmentItems = new ArrayList<>();
        int completedModules = 0;
        int totalModules = 0;

        if (enrollments != null) {
            for (EnrollmentResponseDTO enrollment : enrollments) {
                String courseId = enrollment.getCourseId();
                String courseName = "Unknown Course (" + courseId + ")";
                
                // Get course title
                try {
                    CourseResponseDTO courseResponse = courseClient.getCourseById(courseId);
                    if (courseResponse != null && courseResponse.getTitle() != null) {
                        courseName = courseResponse.getTitle();
                    }
                } catch (Exception e) {
                    log.error("Failed to fetch course details for courseId {}: {}", courseId, e.getMessage());
                }

                // Get progress percentage
                int progressPercentage = 0;
                try {
                    ProgressDTO progressDTO = progressClient.getProgress(studentId, courseId);
                    if (progressDTO != null) {
                        progressPercentage = (int) Math.round(progressDTO.getCompletionPercentage());
                    }
                } catch (Exception e) {
                    log.error("Failed to fetch progress percentage for student ID {} and course ID {}: {}", studentId, courseId, e.getMessage());
                }

                // Map enrolledDate
                String enrolledDateStr = enrollment.getDateEnrolled() != null ? enrollment.getDateEnrolled().toString() : "";

                enrollmentItems.add(StudentActivityReportDTO.EnrollmentReportItem.builder()
                        .courseName(courseName)
                        .progressPercentage(progressPercentage)
                        .enrolledDate(enrolledDateStr)
                        .build());
            }
        }

        // Fetch overall progress summaries to calculate total completed modules for XP/Time estimation
        try {
            Map<String, Object> progressSummary = progressClient.getUserCourseProgress(studentId);
            if (progressSummary != null && progressSummary.containsKey("progress")) {
                List<?> rawProgressList = (List<?>) progressSummary.get("progress");
                if (rawProgressList != null) {
                    for (Object obj : rawProgressList) {
                        if (obj instanceof Map) {
                            Map<?, ?> pMap = (Map<?, ?>) obj;
                            Number comp = (Number) pMap.get("completedModules");
                            Number tot = (Number) pMap.get("totalModules");
                            if (comp != null) completedModules += comp.intValue();
                            if (tot != null) totalModules += tot.intValue();
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to fetch progress summary for student ID {}: {}", studentId, e.getMessage());
        }

        // 4. Fetch Exam attempts from exam-service
        List<ExamResultResponseDTO> examResults = Collections.emptyList();
        try {
            examResults = examClient.getUserExamResults(studentId);
        } catch (Exception e) {
            log.error("Failed to fetch exam results for student ID {} from exam-service: {}", studentId, e.getMessage());
        }

        List<StudentActivityReportDTO.ExamReportItem> examItems = new ArrayList<>();
        double totalExamScores = 0.0;
        int examAttemptsCount = 0;

        if (examResults != null) {
            for (ExamResultResponseDTO examResult : examResults) {
                examAttemptsCount++;
                if (examResult.getScore() != null) {
                    totalExamScores += examResult.getScore();
                }

                examItems.add(StudentActivityReportDTO.ExamReportItem.builder()
                        .examTitle(examResult.getExamTitle() != null ? examResult.getExamTitle() : "Unknown Exam")
                        .examType(examResult.getExamType() != null ? examResult.getExamType() : "PRACTICE")
                        .score(examResult.getScore())
                        .status(examResult.getStatus() != null ? examResult.getStatus() : "COMPLETED")
                        .build());
            }
        }

        // 5. Calculate activity metrics dynamically
        // 1 completed module = 15 minutes of learning. 1 exam attempt = 20 minutes.
        int timeSpent = (completedModules * 15) + (examAttemptsCount * 20);
        // Actual DB-backed XP
        int xpEarned = userResponse.getXp() != null ? userResponse.getXp() : 0;
        int dailyAverageTime = timeSpent > 0 ? Math.max(1, (int) Math.round(timeSpent / 7.0)) : 0;

        StudentActivityReportDTO.ActivityReportItem activityReport = StudentActivityReportDTO.ActivityReportItem.builder()
                .timeSpent(timeSpent)
                .xpEarned(xpEarned)
                .dailyAverageTime(dailyAverageTime)
                .build();

        // 6. Assemble the report DTO
        String joinedDate = "June 2026"; // Mock/default joined date fallback
        if (userResponse.getCreatedAt() != null) {
            try {
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH);
                joinedDate = userResponse.getCreatedAt().format(formatter);
            } catch (Exception e) {
                log.error("Failed to format createdAt date: {}", e.getMessage());
            }
        }

        return StudentActivityReportDTO.builder()
                .profilePictureUrl(userResponse.getProfilePictureUrl())
                .name(userResponse.getName())
                .email(userResponse.getEmail())
                .bio(userResponse.getBio())
                .mobile(userResponse.getMobile())
                .collegeName(userResponse.getCollegeName())
                .joinedDate(joinedDate)
                .enrollments(enrollmentItems)
                .activity(activityReport)
                .exams(examItems)
                .build();
    }
}
