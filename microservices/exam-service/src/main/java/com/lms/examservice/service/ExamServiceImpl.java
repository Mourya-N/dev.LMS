package com.lms.examservice.service;

import com.lms.examservice.client.EnrollmentClient;
import com.lms.examservice.client.PaymentClient;
import com.lms.examservice.dto.EnrollmentResponseDTO;
import java.util.Objects;
import com.lms.examservice.dto.ExamQuestionRequestDTO;
import com.lms.examservice.dto.ExamRequestDTO;
import com.lms.examservice.dto.ExamResponseDTO;
import com.lms.examservice.enums.ExamVisibility;
import com.lms.examservice.mapper.ExamMapper;
import com.lms.examservice.model.Exam;
import com.lms.examservice.model.ExamQuestion;
import com.lms.examservice.repository.ExamRepository;
import com.lms.examservice.service.ExamService;
import com.lms.examservice.exception.ResourceNotFoundException;
import jakarta.persistence.EntityNotFoundException;
import com.lms.examservice.model.Question;
import com.lms.examservice.repository.QuestionRepository;
import com.lms.examservice.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final EnrollmentClient enrollmentClient;
    private  final PaymentClient paymentClient;

    @Override
    public ExamResponseDTO createExam(ExamRequestDTO dto) {
        // Validate and fetch all referenced questions
        List<ExamQuestion> examQuestions = new ArrayList<>();

        for (ExamQuestionRequestDTO q : dto.getQuestions()) {
            Question question = questionRepository.findById(q.getQuestionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Question not found with ID: " + q.getQuestionId()));

            ExamQuestion examQuestion = new ExamQuestion();
            examQuestion.setQuestion(question);
            examQuestion.setMarks(q.getMarks());
            examQuestion.setQuestionOrder(q.getQuestionOrder());
            examQuestion.setQuestionType(question.getType());

            examQuestions.add(examQuestion);
        }

        // Map DTO to entity and attach validated questions
        Exam exam = ExamMapper.toEntity(dto);
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            orgId = dto.getOrganizationId();
        }
        if (orgId == null) {
            orgId = dto.getCreatedBy(); // Fallback
        }
        exam.setOrganizationId(orgId);
        exam.setExamQuestions(examQuestions);
        examQuestions.forEach(eq -> eq.setExam(exam)); // Set back reference

        // Save and return DTO
        return ExamMapper.toResponseDTO(examRepository.save(exam));
    }


    @Override
    @Transactional
    public ExamResponseDTO updateExam(Long id, ExamRequestDTO examRequestDTO) {
        Exam existingExam = examRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Exam not found with id: " + id));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(existingExam.getOrganizationId())) {
            throw new EntityNotFoundException("Exam not found or access denied");
        }

        // Update normal + enum fields
        existingExam.setTitle(examRequestDTO.getTitle());
        existingExam.setDescription(examRequestDTO.getDescription());
        existingExam.setInstructions(examRequestDTO.getInstructions());
        existingExam.setType(examRequestDTO.getType()); // Enum
        existingExam.setExamMode(examRequestDTO.getExamMode()); // Enum
        existingExam.setVisibility(examRequestDTO.getVisibility()); // Enum
        existingExam.setTotalMarks(examRequestDTO.getTotalMarks());
        existingExam.setPassingPercentage(examRequestDTO.getPassingPercentage());
        existingExam.setAllowTabSwitching(examRequestDTO.isAllowTabSwitching());
        existingExam.setProctoringEnabled(examRequestDTO.isProctoringEnabled());
        existingExam.setStartTime(examRequestDTO.getStartTime());
        existingExam.setEndTime(examRequestDTO.getEndTime());
        existingExam.setDueDateTime(examRequestDTO.getDueDateTime());
        existingExam.setDurationMinutes(examRequestDTO.getDurationMinutes());
        existingExam.setMaxAttempts(examRequestDTO.getMaxAttempts());
        existingExam.setAllowReattempt(examRequestDTO.isAllowReattempt());
        existingExam.setPaid(examRequestDTO.isPaid());
        existingExam.setCourseId(examRequestDTO.getCourseId());
        existingExam.setUpdatedAt(LocalDateTime.now());

        // Handle exam questions
        if (examRequestDTO.getQuestions() != null) {
            existingExam.getExamQuestions().clear();

            List<ExamQuestion> newQuestions = new ArrayList<>();
            for (ExamQuestionRequestDTO q : examRequestDTO.getQuestions()) {
                Question question = questionRepository.findById(q.getQuestionId())
                        .orElseThrow(() -> new ResourceNotFoundException("Question not found with ID: " + q.getQuestionId()));

                ExamQuestion examQuestion = new ExamQuestion();
                examQuestion.setQuestion(question);
                examQuestion.setMarks(q.getMarks());
                examQuestion.setQuestionOrder(q.getQuestionOrder());
                examQuestion.setQuestionType(question.getType());
                examQuestion.setExam(existingExam);

                newQuestions.add(examQuestion);
            }
            existingExam.getExamQuestions().addAll(newQuestions);
        }

        Exam updatedExam = examRepository.save(existingExam);

        return ExamMapper.toResponseDTO(updatedExam);
    }


    @Override
    public ExamResponseDTO getExamById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(exam.getOrganizationId())) {
            throw new ResourceNotFoundException("Exam not found or access denied");
        }
        return ExamMapper.toResponseDTO(exam);
    }

    @Override
    public List<ExamResponseDTO> getExamByCreatedBy(String id) {
        List<Exam> exams = examRepository.findAllByOrganizationId(id);
        return filterExamsForStudent(exams);
    }

    @Override
    public List<ExamResponseDTO> getAllExams() {
        if (SecurityUtils.isSuperAdmin()) {
            return examRepository.findAll().stream()
                    .map(ExamMapper::toResponseDTO)
                    .collect(Collectors.toList());
        }
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            return List.of();
        }
        return examRepository.findAllByOrganizationId(orgId).stream()
                .map(ExamMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ExamResponseDTO> getAvailableExams() {
        List<Exam> exams;
        if (SecurityUtils.isSuperAdmin()) {
            exams = examRepository.findByVisibilityAndStartTimeBefore(
                            ExamVisibility.PUBLIC,
                            LocalDateTime.now()
                    );
        } else {
            String orgId = SecurityUtils.getCurrentUserOrganizationId();
            if (orgId == null) {
                return List.of();
            }
            exams = examRepository.findByVisibilityAndOrganizationIdAndStartTimeBefore(
                            ExamVisibility.PUBLIC,
                            orgId,
                            LocalDateTime.now()
                    );
        }
        return filterExamsForStudent(exams);
    }

    private List<ExamResponseDTO> filterExamsForStudent(List<Exam> exams) {
        String role = SecurityUtils.getCurrentUserRole();
        if ("USER".equals(role)) {
            String userIdStr = SecurityUtils.getCurrentUserId();
            if (userIdStr != null) {
                try {
                    Long userId = Long.parseLong(userIdStr);
                    List<String> enrolledCourseIds = enrollmentClient.getUserEnrollments(userId).stream()
                            .map(EnrollmentResponseDTO::getCourseId)
                            .filter(Objects::nonNull)
                            .map(String::trim)
                            .collect(Collectors.toList());

                    return exams.stream()
                            .filter(exam -> exam.getCourseId() == null || exam.getCourseId().trim().isEmpty() || enrolledCourseIds.contains(exam.getCourseId().trim()))
                            .map(ExamMapper::toResponseDTO)
                            .collect(Collectors.toList());
                } catch (Exception e) {
                    // Fallback to only non-course/public exams if enrollment service is down
                    return exams.stream()
                            .filter(exam -> exam.getCourseId() == null || exam.getCourseId().trim().isEmpty())
                            .map(ExamMapper::toResponseDTO)
                            .collect(Collectors.toList());
                }
            }
        }
        return exams.stream()
                .map(ExamMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteExam(Long id) {
        examRepository.deleteById(id);
    }

    @Override
    public void validateExamAccess(Long examId, Long userId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(exam.getOrganizationId())) {
            throw new ResourceNotFoundException("Exam not found or access denied");
        }

        if (exam.getVisibility() == ExamVisibility.PUBLIC && !exam.isPaid()) {
            return; // Global exam → allow
        }

        String courseId = exam.getCourseId(); // Assuming this is String type

        if (courseId != null) {
            Boolean enrolled = enrollmentClient.isEnrolled(userId,courseId);
            if (!enrolled) {
                throw new ResourceNotFoundException("User is not enrolled in the course");
            }
        }
        if (exam.isPaid()) {
            Boolean paid = paymentClient.isPaymentDone(userId,examId);
            if (!paid) {
                throw new ResourceNotFoundException("User has not completed payment");
            }
        }
    }
}
