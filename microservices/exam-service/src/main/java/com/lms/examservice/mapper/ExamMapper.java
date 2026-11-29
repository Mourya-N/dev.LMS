package com.lms.examservice.mapper;

import com.lms.examservice.dto.*;
import com.lms.examservice.model.*;

import java.util.List;
import java.util.stream.Collectors;

public class ExamMapper {

    public static Exam toEntity(ExamRequestDTO dto) {
        Exam exam = Exam.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .instructions(dto.getInstructions())
                .type(dto.getType())
                .examMode(dto.getExamMode())
                .visibility(dto.getVisibility())
                .totalMarks(dto.getTotalMarks())
                .passingPercentage(dto.getPassingPercentage())
                .allowTabSwitching(dto.isAllowTabSwitching())
                .tabSwitchLimit(dto.getTabSwitchLimit() != null ? dto.getTabSwitchLimit() : 3)
                .proctoringEnabled(dto.isProctoringEnabled())
                .showReportsToStudent(dto.isShowReportsToStudent())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .dueDateTime(dto.getDueDateTime())
                .durationMinutes(dto.getDurationMinutes())
                .maxAttempts(dto.getMaxAttempts())
                .allowReattempt(dto.isAllowReattempt())
                .createdBy(dto.getCreatedBy())
                .paid(dto.isPaid())
                .courseId(dto.getCourseId())
                .organizationId(dto.getOrganizationId())
                .xp(dto.getXp() != null ? dto.getXp() : 100)
                .build();

        if (dto.getQuestions() != null) {
            List<ExamQuestion> questions = dto.getQuestions().stream()
                    .map(q -> ExamQuestion.builder()
                            .question(Question.builder().id(q.getQuestionId()).build())
                            .marks(q.getMarks())
                            .questionOrder(q.getQuestionOrder())
                            .exam(exam)
                            .build())
                    .collect(Collectors.toList());

            exam.setExamQuestions(questions);
        }

        return exam;
    }

    public static ExamResponseDTO toResponseDTO(Exam exam) {
        ExamResponseDTO dto = new ExamResponseDTO();
        dto.setId(exam.getId());
        dto.setTitle(exam.getTitle());
        dto.setDescription(exam.getDescription());
        dto.setInstructions(exam.getInstructions());
        dto.setType(exam.getType());
        dto.setExamMode(exam.getExamMode());
        dto.setVisibility(exam.getVisibility());
        dto.setTotalMarks(exam.getTotalMarks());
        dto.setXp(exam.getXp());
        dto.setPassingPercentage(exam.getPassingPercentage());
        dto.setAllowTabSwitching(exam.isAllowTabSwitching());
        dto.setTabSwitchLimit(exam.getTabSwitchLimit());
        dto.setProctoringEnabled(exam.isProctoringEnabled());
        dto.setShowReportsToStudent(exam.isShowReportsToStudent());
        dto.setStartTime(exam.getStartTime());
        dto.setEndTime(exam.getEndTime());
        dto.setDueDateTime(exam.getDueDateTime());
        dto.setDurationMinutes(exam.getDurationMinutes());
        dto.setMaxAttempts(exam.getMaxAttempts());
        dto.setAllowReattempt(exam.isAllowReattempt());
        dto.setCreatedBy(exam.getCreatedBy());
        dto.setCreatedAt(exam.getCreatedAt());
        dto.setUpdatedAt(exam.getUpdatedAt());
        dto.setPaid(exam.isPaid());
        dto.setCourseId(exam.getCourseId());
        dto.setOrganizationId(exam.getOrganizationId());

        if (exam.getExamQuestions() != null) {
            List<ExamQuestionResponseDTO> questions = exam.getExamQuestions().stream()
                    .map(eq -> {
                        ExamQuestionResponseDTO q = new ExamQuestionResponseDTO();
                        q.setQuestionId(eq.getQuestion().getId());
                        q.setMarks(eq.getMarks());
                        q.setQuestionOrder(eq.getQuestionOrder());
                        q.setType(eq.getQuestionType());
                        return q;
                    })
                    .collect(Collectors.toList());
            dto.setQuestions(questions);
        }

        return dto;
    }

    public static ExamQuestion toExamQuestionEntity(ExamQuestionRequestDTO dto) {
        Question question = new Question();
        question.setId(dto.getQuestionId()); // Only set ID for mapping


        return ExamQuestion.builder()
                .question(question) //  now passing Question object
                .marks(dto.getMarks())
                .questionOrder(dto.getQuestionOrder())
                .questionType(question.getType())
                .build();
    }

}
