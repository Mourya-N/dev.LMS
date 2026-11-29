package com.lms.reportingservice.service;

import com.lms.reportingservice.client.AssignmentClient;
import com.lms.reportingservice.client.ContentClient;
import com.lms.reportingservice.client.CourseClient;
import com.lms.reportingservice.client.UserClient;
import com.lms.reportingservice.dto.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssignmentReportService {

    private final CourseClient courseClient;
    private final ContentClient contentClient;
    private final UserClient userClient;
    private final AssignmentClient assignmentClient;

    public List<AssignmentReportItemDTO> getAssignmentReportList(String orgId, String courseId) {
        Map<String, String> courseNames = new HashMap<>();
        List<String> activeCourseIds = new ArrayList<>();

        if (courseId == null || courseId.trim().isEmpty() || "ALL".equalsIgnoreCase(courseId)) {
            try {
                List<CourseResponseDTO> courses = courseClient.getByOrg(orgId);
                if (courses != null) {
                    for (CourseResponseDTO c : courses) {
                        courseNames.put(c.getId(), c.getTitle());
                        activeCourseIds.add(c.getId());
                    }
                }
            } catch (Exception e) {
                log.error("Failed to fetch courses for orgId: {}", orgId, e);
            }
        } else {
            try {
                CourseResponseDTO c = courseClient.getCourseById(courseId);
                if (c != null) {
                    courseNames.put(c.getId(), c.getTitle());
                    activeCourseIds.add(c.getId());
                }
            } catch (Exception e) {
                log.error("Failed to fetch course details for courseId: {}", courseId, e);
            }
        }

        List<AssignmentReportItemDTO> reportsList = new ArrayList<>();
        for (String cid : activeCourseIds) {
            // 1. Fetch content items from content-service
            List<ContentResponseDTO> contents = null;
            try {
                contents = contentClient.getContentsByCourse(cid);
            } catch (Exception e) {
                log.error("Failed to fetch syllabus contents for courseId: {}", cid, e);
            }

            if (contents != null && !contents.isEmpty()) {
                List<String> contentIds = contents.stream()
                        .map(ContentResponseDTO::getId)
                        .collect(Collectors.toList());

                // Fetch questions for these contentIds from assignment-service
                List<AssignmentQuestionDTO> questions = null;
                try {
                    questions = assignmentClient.getQuestionsByContentIds(contentIds);
                } catch (Exception e) {
                    log.error("Failed to fetch questions for contentIds from assignment-service", e);
                }

                if (questions != null && !questions.isEmpty()) {
                    Map<String, List<AssignmentQuestionDTO>> questionsByContent = questions.stream()
                            .collect(Collectors.groupingBy(AssignmentQuestionDTO::getContentId));

                    for (ContentResponseDTO content : contents) {
                        List<AssignmentQuestionDTO> contentQuestions = questionsByContent.get(content.getId());
                        if (contentQuestions != null && !contentQuestions.isEmpty()) {
                            // Determine if it has coding questions
                            boolean isCoding = contentQuestions.stream()
                                    .anyMatch(q -> "CODING".equalsIgnoreCase(q.getType()));

                            int totalQuestions = contentQuestions.size();
                            double totalMarks = contentQuestions.stream()
                                    .mapToDouble(q -> q.getMarks() != null ? q.getMarks() : 1.0)
                                    .sum();

                            reportsList.add(AssignmentReportItemDTO.builder()
                                    .id(content.getId())
                                    .title(content.getTitle())
                                    .courseId(cid)
                                    .courseName(courseNames.get(cid))
                                    .type(isCoding ? "CODING" : "QUIZ")
                                    .totalQuestions(totalQuestions)
                                    .totalMarks(totalMarks)
                                    .published(content.getIsPublished() != null ? content.getIsPublished() : false)
                                    .dueDate(null)
                                    .build());
                        }
                    }
                }
            }

            // 2. Fetch Tasks from assignment-service for this course
            try {
                List<TaskDTO> tasks = assignmentClient.getTasksByCourseId(cid, false);
                if (tasks != null) {
                    for (TaskDTO task : tasks) {
                        reportsList.add(AssignmentReportItemDTO.builder()
                                .id(String.valueOf(task.getId()))
                                .title(task.getTitle())
                                .courseId(cid)
                                .courseName(courseNames.get(cid))
                                .type("TASK")
                                .totalQuestions(1)
                                .totalMarks(task.getTotalMarks() != null ? task.getTotalMarks() : 100.0)
                                .published(task.isPublished())
                                .dueDate(task.getDueDate())
                                .build());
                    }
                }
            } catch (Exception e) {
                log.error("Failed to fetch tasks for courseId: {}", cid, e);
            }
        }

        return reportsList;
    }

    public List<AssignmentReportResultDTO> getAssignmentReportResults(String id, String type) {
        if ("TASK".equalsIgnoreCase(type)) {
            Long taskId = Long.parseLong(id);
            TaskDTO task = assignmentClient.getTaskById(taskId);
            if (task == null) {
                throw new RuntimeException("Task not found with id: " + taskId);
            }

            List<TaskSubmissionDTO> submissions = assignmentClient.getSubmissions(taskId);
            if (submissions == null) {
                return new ArrayList<>();
            }
            
            return submissions.stream().map(submission -> {
                double score = submission.getAllocatedMarks() != null ? submission.getAllocatedMarks() : 0.0;
                double maxMarks = task.getTotalMarks() != null ? task.getTotalMarks() : 100.0;
                double percentage = maxMarks > 0 ? (score / maxMarks) * 100.0 : 0.0;
                return AssignmentReportResultDTO.builder()
                        .studentName(submission.getStudentName() != null ? submission.getStudentName() : "-")
                        .studentEmail(submission.getStudentEmail() != null ? submission.getStudentEmail() : "-")
                        .score(score)
                        .maxMarks(maxMarks)
                        .percentage(percentage)
                        .status(submission.getAllocatedMarks() != null ? (percentage >= 50.0 ? "Passed" : "Failed") : "Submitted")
                        .finishedAt(submission.getSubmittedAt() != null ? submission.getSubmittedAt().toString() : null)
                        .build();
            }).collect(Collectors.toList());

        } else { // QUIZ or CODING
            String contentId = id;
            List<AssignmentQuestionDTO> questions = assignmentClient.getQuestionsForAdmin(contentId);
            double maxMarks = 0.0;
            if (questions != null) {
                maxMarks = questions.stream()
                        .mapToDouble(q -> q.getMarks() != null ? q.getMarks() : 1.0)
                        .sum();
            }

            List<AssignmentAttemptResponseDTO> attempts = assignmentClient.getAttemptsByContentId(contentId);
            if (attempts == null) {
                return new ArrayList<>();
            }
            
            Map<String, List<AssignmentAttemptResponseDTO>> studentAttempts = attempts.stream()
                    .collect(Collectors.groupingBy(AssignmentAttemptResponseDTO::getStudentId));

            List<AssignmentReportResultDTO> results = new ArrayList<>();
            for (Map.Entry<String, List<AssignmentAttemptResponseDTO>> entry : studentAttempts.entrySet()) {
                String studentId = entry.getKey();
                // Select only the first attempt
                AssignmentAttemptResponseDTO earliestAttempt = entry.getValue().stream()
                        .min(Comparator.comparing(
                                AssignmentAttemptResponseDTO::getSubmittedAt,
                                Comparator.nullsLast(Comparator.naturalOrder())
                        ))
                        .orElse(null);

                if (earliestAttempt != null) {
                    String studentName = "-";
                    String studentEmail = "-";
                    try {
                        UserResponseDTO user = userClient.getUserById(Long.parseLong(studentId));
                        if (user != null) {
                            studentName = user.getName();
                            studentEmail = user.getEmail();
                        }
                    } catch (Exception e) {
                        log.error("Failed to fetch user details for userId: {}", studentId, e);
                    }

                    double score = earliestAttempt.getScore() != null ? earliestAttempt.getScore() : 0.0;
                    double finalMaxMarks = maxMarks;
                    double percentage = finalMaxMarks > 0 ? (score / finalMaxMarks) * 100.0 : 0.0;

                    results.add(AssignmentReportResultDTO.builder()
                            .studentName(studentName)
                            .studentEmail(studentEmail)
                            .score(score)
                            .maxMarks(finalMaxMarks)
                            .percentage(percentage)
                            .status(percentage >= 50.0 ? "Passed" : "Failed")
                            .finishedAt(earliestAttempt.getSubmittedAt() != null ? earliestAttempt.getSubmittedAt().toString() : null)
                            .build());
                }
            }
            return results;
        }
    }
}
