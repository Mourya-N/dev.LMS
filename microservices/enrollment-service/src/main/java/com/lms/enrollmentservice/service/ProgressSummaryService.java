package com.lms.enrollmentservice.service;

import com.lms.enrollmentservice.client.CourseClient;
import com.lms.enrollmentservice.client.ProgressClient;
import com.lms.enrollmentservice.dto.CourseDto;
import com.lms.enrollmentservice.dto.CourseProgressSummaryDTO;
import com.lms.enrollmentservice.dto.ProgressDTO;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.repository.EnrollmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProgressSummaryService {

    private final EnrollmentRepository enrollmentRepository;
    private final ProgressClient progressClient; // FeignClient to call progress-service
    private final CourseClient courseClient;

    public CourseProgressSummaryDTO getUserCourseProgress(Long userId) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserId(userId);

        int completedCount = 0;
        int total = 0;
        List<String> completedCourseNames = new ArrayList<>();
        List<String> pendingCourseNames = new ArrayList<>();

        if (enrollments != null) {
            for (Enrollment enrollment : enrollments) {
                // Only count active approved enrollments
                if (enrollment.getStatus() != Enrollment.Status.APPROVED) {
                    continue;
                }
                total++;
                String courseId = enrollment.getCourseId();
                try {
                    ProgressDTO progress = progressClient.getProgress(userId, courseId);
                    CourseDto course = courseClient.getCourseById(courseId);

                    if (course == null) {
                        total--;
                        continue;
                    }

                    if (progress != null && progress.getCompletionPercentage() == 100.0) {
                        completedCount++;
                        completedCourseNames.add(course.getTitle());
                    } else {
                        pendingCourseNames.add(course.getTitle());
                    }
                } catch (Exception e) {
                    log.error("Failed to query progress/details for course {} and user {}: {}", courseId, userId, e.getMessage());
                    // Assume pending if querying fails
                    pendingCourseNames.add("Course ID: " + courseId);
                }
            }
        }

        double percentage = (total > 0) ? ((double) completedCount / total) * 100 : 0.0;

        return CourseProgressSummaryDTO.builder()
                .userId(userId)
                .completedCourses(completedCount)
                .totalCourses(total)
                .completionPercentage(percentage)
                .status(completedCount + "/" + total + " completed")
                .completedCourseName(completedCourseNames)
                .pendingCourseName(pendingCourseNames)
                .build();
    }
}

