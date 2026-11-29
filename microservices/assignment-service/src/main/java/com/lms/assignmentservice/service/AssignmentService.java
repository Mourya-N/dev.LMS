package com.lms.assignmentservice.service;

import com.lms.assignmentservice.dto.*;
import com.lms.assignmentservice.model.*;
import com.lms.assignmentservice.repository.AssignmentAttemptRepository;
import com.lms.assignmentservice.repository.AssignmentQuestionRepository;
import com.lms.assignmentservice.repository.TaskRepository;
import com.lms.assignmentservice.repository.TaskSubmissionRepository;
import com.lms.assignmentservice.client.ContentClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentQuestionRepository questionRepository;
    private final AssignmentAttemptRepository attemptRepository;
    private final TaskRepository taskRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final ContentClient contentClient;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @jakarta.annotation.PostConstruct
    public void initDatabase() {
        try {
            jdbcTemplate.execute("ALTER TABLE assignment_questions ADD COLUMN timer INT");
            System.out.println("SCHEMA UPDATE: Successfully added 'timer' column to assignment_questions!");
        } catch (Exception e) {
            System.out.println("SCHEMA UPDATE: 'timer' column already exists or failed to add: " + e.getMessage());
        }
    }

    @Transactional
    public List<AssignmentQuestionDTO> saveQuestions(String contentId, List<AssignmentQuestionDTO> questionDTOs) {
        // Delete existing questions for this contentId if needed, or update. 
        // For simplicity, we'll delete and recreate or just add.
        // The user wants to "add multiple questions", so we'll replace the set for that contentId.
        List<AssignmentQuestion> existing = questionRepository.findByContentId(contentId);
        questionRepository.deleteAll(existing);

        List<AssignmentQuestion> questions = questionDTOs.stream().map(dto -> {
            AssignmentQuestion question = AssignmentQuestion.builder()
                    .contentId(contentId)
                    .title(dto.getTitle())
                    .description(dto.getDescription())
                    .keyAnswer(dto.getKeyAnswer())
                    .type(dto.getType())
                    .difficulty(dto.getDifficulty())
                    .timer(dto.getTimer())
                    .marks(dto.getMarks() != null ? dto.getMarks() : 1.0)
                    .published(dto.isPublished())
                    .questionBankId(dto.getQuestionBankId())
                    .build();

            if (dto.getOptions() != null) {
                List<AssignmentOption> options = dto.getOptions().stream().map(o -> 
                    AssignmentOption.builder()
                            .optionText(o.getOptionText())
                            .correct(o.isCorrect())
                            .question(question)
                            .build()
                ).collect(Collectors.toList());
                question.setOptions(options);
            }
            return question;
        }).collect(Collectors.toList());

        return questionRepository.saveAll(questions).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AssignmentQuestionDTO> getQuestionsByContentId(String contentId, boolean onlyPublished) {
        List<AssignmentQuestion> questions;
        if (onlyPublished) {
            questions = questionRepository.findByContentIdAndPublished(contentId, true);
        } else {
            questions = questionRepository.findByContentId(contentId);
        }
        return questions.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public void publishAssignments(String contentId) {
        List<AssignmentQuestion> questions = questionRepository.findByContentId(contentId);
        questions.forEach(q -> q.setPublished(true));
        questionRepository.saveAll(questions);
    }

    @Transactional
    public void deleteAssignmentsByContentIds(List<String> contentIds) {
        if (contentIds == null || contentIds.isEmpty()) {
            return;
        }
        List<AssignmentAttempt> attempts = attemptRepository.findByContentIdIn(contentIds);
        attemptRepository.deleteAll(attempts);

        List<AssignmentQuestion> questions = questionRepository.findByContentIdIn(contentIds);
        questionRepository.deleteAll(questions);
    }

    @Transactional
    public AssignmentResultDTO submitAssignment(AssignmentSubmitDTO submitDTO) {
        AssignmentAttempt attempt = AssignmentAttempt.builder()
                .studentId(submitDTO.getStudentId())
                .contentId(submitDTO.getContentId())
                .status("COMPLETED")
                .build();

        List<QuestionAttempt> attempts = new ArrayList<>();
        double totalScore = 0;

        for (QuestionAttemptDTO qaDTO : submitDTO.getQuestionAttempts()) {
            Optional<AssignmentQuestion> questionOpt = questionRepository.findById(qaDTO.getQuestionId());
            if (questionOpt.isPresent()) {
                AssignmentQuestion question = questionOpt.get();
                boolean isCorrect = false;
                double marks = 0;
                double qMarks = question.getMarks() != null ? question.getMarks() : 1.0;

                if ("MCQ".equals(question.getType())) {
                    isCorrect = question.getOptions().stream()
                            .anyMatch(o -> o.isCorrect() && o.getId().equals(qaDTO.getSelectedOptionId()));
                    marks = isCorrect ? qMarks : 0.0;
                } else {
                    // For long answer, we might need manual grading or AI, but for now simple match
                    isCorrect = question.getKeyAnswer() != null && question.getKeyAnswer().equalsIgnoreCase(qaDTO.getAnswerText());
                    marks = isCorrect ? qMarks : 0.0;
                }

                QuestionAttempt qa = QuestionAttempt.builder()
                        .attempt(attempt)
                        .questionId(question.getId())
                        .selectedOptionId(qaDTO.getSelectedOptionId())
                        .answerText(qaDTO.getAnswerText())
                        .correct(isCorrect)
                        .marksAwarded(marks)
                        .build();
                attempts.add(qa);
                totalScore += marks;
            }
        }

        attempt.setQuestionAttempts(attempts);
        attempt.setScore(totalScore);
        AssignmentAttempt saved = attemptRepository.save(attempt);

        return mapToResultDTO(saved);
    }

    private AssignmentQuestionDTO mapToDTO(AssignmentQuestion q) {
        return AssignmentQuestionDTO.builder()
                .id(q.getId())
                .contentId(q.getContentId())
                .title(q.getTitle())
                .description(q.getDescription())
                .keyAnswer(q.getKeyAnswer())
                .type(q.getType())
                .difficulty(q.getDifficulty())
                .timer(q.getTimer())
                .marks(q.getMarks())
                .published(q.isPublished())
                .questionBankId(q.getQuestionBankId())
                .options(q.getOptions() != null ? q.getOptions().stream().map(o -> 
                    AssignmentOptionDTO.builder()
                            .id(o.getId())
                            .optionText(o.getOptionText())
                            .correct(o.isCorrect())
                            .build()
                ).collect(Collectors.toList()) : null)
                .build();
    }

    public List<Long> getAssignmentQuestionBankIds() {
        return questionRepository.findDistinctQuestionBankIds();
    }

    public List<AssignmentAttemptResponseDTO> getAttemptsByContentId(String contentId) {
        return attemptRepository.findByContentId(contentId).stream()
                .map(a -> AssignmentAttemptResponseDTO.builder()
                        .id(a.getId())
                        .studentId(a.getStudentId())
                        .contentId(a.getContentId())
                        .score(a.getScore())
                        .status(a.getStatus())
                        .submittedAt(a.getSubmittedAt())
                        .build())
                .collect(Collectors.toList());
    }

    public List<AssignmentQuestionDTO> getQuestionsByContentIds(List<String> contentIds) {
        if (contentIds == null || contentIds.isEmpty()) {
            return new ArrayList<>();
        }
        return questionRepository.findByContentIdIn(contentIds).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private AssignmentResultDTO mapToResultDTO(AssignmentAttempt a) {
        return AssignmentResultDTO.builder()
                .attemptId(a.getId())
                .contentId(a.getContentId())
                .score(a.getScore())
                .status(a.getStatus())
                .submittedAt(a.getSubmittedAt())
                .questionResults(a.getQuestionAttempts().stream().map(qa -> 
                    QuestionResultDTO.builder()
                            .questionId(qa.getQuestionId())
                            .correct(qa.isCorrect())
                            .marksAwarded(qa.getMarksAwarded())
                            .build()
                ).collect(Collectors.toList()))
                .build();
    }

    public boolean isAssignmentsAndTasksCompleted(String studentId, String courseId) {
        List<ContentResponseDTO> contents;
        try {
            contents = contentClient.getContentsByCourse(courseId);
        } catch (Exception e) {
            contents = new ArrayList<>();
        }
        
        if (contents != null) {
            for (ContentResponseDTO content : contents) {
                List<AssignmentQuestion> questions = questionRepository.findByContentIdAndPublished(content.getId(), true);
                if (questions != null && !questions.isEmpty()) {
                    List<AssignmentAttempt> attempts = attemptRepository.findByStudentIdAndContentId(studentId, content.getId());
                    boolean completed = attempts != null && attempts.stream().anyMatch(a -> "COMPLETED".equalsIgnoreCase(a.getStatus()));
                    if (!completed) {
                        return false;
                    }
                }
            }
        }

        List<Task> tasks = taskRepository.findByCourseIdAndPublished(courseId, true);
        if (tasks != null) {
            for (Task task : tasks) {
                Optional<TaskSubmission> submissionOpt = taskSubmissionRepository.findByTaskIdAndStudentId(task.getId(), studentId);
                if (submissionOpt.isEmpty()) {
                    return false;
                }
            }
        }

        return true;
    }

    public Map<String, Map<String, Boolean>> getAssignmentStatusByCourse(String studentId, String courseId) {
        List<ContentResponseDTO> contents;
        try {
            contents = contentClient.getContentsByCourse(courseId);
        } catch (Exception e) {
            contents = new ArrayList<>();
        }
        
        Map<String, Map<String, Boolean>> statusMap = new HashMap<>();
        if (contents != null) {
            for (ContentResponseDTO content : contents) {
                List<AssignmentQuestion> questions = questionRepository.findByContentIdAndPublished(content.getId(), true);
                boolean hasAssignment = questions != null && !questions.isEmpty();
                boolean isCompleted = false;
                if (hasAssignment) {
                    List<AssignmentAttempt> attempts = attemptRepository.findByStudentIdAndContentId(studentId, content.getId());
                    isCompleted = attempts != null && attempts.stream().anyMatch(a -> "COMPLETED".equalsIgnoreCase(a.getStatus()));
                }
                
                Map<String, Boolean> info = new HashMap<>();
                info.put("hasAssignment", hasAssignment);
                info.put("completed", isCompleted);
                statusMap.put(content.getId(), info);
            }
        }
        return statusMap;
    }
}
