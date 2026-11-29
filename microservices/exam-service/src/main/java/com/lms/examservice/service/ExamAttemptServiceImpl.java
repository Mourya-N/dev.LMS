package com.lms.examservice.service;

import com.google.common.util.concurrent.AtomicDouble;
import com.lms.examservice.dto.*;
import com.lms.examservice.enums.EvaluationStatus;
import com.lms.examservice.enums.ExamAttemptStatus;
import com.lms.examservice.enums.ExamResultStatus;
import com.lms.examservice.enums.QuestionType;
import com.lms.examservice.mapper.ExamAttemptMapper;
import com.lms.examservice.model.*;
import com.lms.examservice.repository.*;
import com.lms.examservice.client.UserClient;
import com.lms.examservice.client.CodingLabClient;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExamAttemptServiceImpl implements ExamAttemptService {

    private final ExamAttemptRepository examAttemptRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final ExamResultRepository examResultRepository;
    private final AIEvaluationService aiEvaluationService;
    private final CodingLabClient codingLabClient;
    private final UserClient userClient;

    private String normalizeOutput(String s) {
        if (s == null) return "";
        return s.trim()
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .replaceAll("\\s+$", ""); // remove trailing whitespace per line
    }

    @Override
    @Transactional
    public ExamAttemptResponseDTO submitAttempt(ExamAttemptRequestDTO request) {
        Exam exam = examRepository.findById(request.getExamId())
                .orElseThrow(() -> new EntityNotFoundException("Exam not found"));

        ExamAttempt attempt = ExamAttemptMapper.toEntity(request, exam);

        if (exam.getDueDateTime() != null && exam.getDueDateTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Exam cannot be submitted: The due date has passed");
        }

        if (exam.getDurationMinutes() != null && exam.getDurationMinutes() > 0) {
            long elapsedMinutes = java.time.Duration.between(attempt.getStartedAt(), LocalDateTime.now()).toMinutes();
            if (elapsedMinutes > exam.getDurationMinutes() + 2) { // 2 minutes grace period
                attempt.setStatus(ExamAttemptStatus.EXPIRED);
            }
        }

        List<Long> questionIds = request.getQuestionAttempts().stream()
                .map(QuestionAttemptRequestDTO::getQuestionId)
                .toList();

        Map<Long, Question> questionMap = questionRepository.findAllWithTestCases(questionIds).stream()
                .collect(Collectors.toMap(Question::getId, q -> q));

        AtomicDouble totalScore = new AtomicDouble(0.0);

        for (QuestionAttempt qa : attempt.getQuestionAttempts()) {
            Question question = questionMap.get(qa.getQuestion().getId());
            if (question == null) continue;

            qa.setQuestion(question);

            if (question.getType() == QuestionType.MCQ) {
                qa.setEvaluationStatus(EvaluationStatus.AI_EVALUATED);
                if (qa.getSelectedOptionId() != null) {
                    question.getOptions().stream()
                            .filter(Option::isCorrect)
                            .findFirst()
                            .ifPresent(correctOption -> {
                              //  boolean correct = correctOption.getId().equals(qa.getSelectedOptionId());
                                boolean correct = String.valueOf(correctOption.getId())
                                        .equals(qa.getSelectedOptionId());

                                double assignedMarks = examQuestionRepository
                                        .findByExamIdAndQuestionId(exam.getId(), question.getId())
                                        .map(eq -> eq.getMarks() != null ? eq.getMarks().doubleValue() : 0.0)
                                        .orElse(0.0);

                                qa.setIsCorrect(correct);
                                qa.setMarksAwarded(correct ? assignedMarks : 0.0);
                                totalScore.addAndGet(qa.getMarksAwarded());
                            });
                } else {
                    qa.setIsCorrect(false);
                    qa.setMarksAwarded(0.0);
                }

            } else if (question.getType() == QuestionType.LONG_ANSWER) {
                int maxMarks = examQuestionRepository.findByExamIdAndQuestionId(exam.getId(), question.getId())
                        .map(ExamQuestion::getMarks).orElse(10);

                try {
                    AIEvaluationService.EvaluationResult aiResult = aiEvaluationService.evaluateLongAnswer(
                            question.getTitle(),
                            question.getKeyAnswer(),
                            qa.getAnswerText() != null ? qa.getAnswerText() : "",
                            maxMarks
                    );

                    qa.setMarksAwarded(aiResult.getMarksAwarded());
                    qa.setAiFeedback(aiResult.getFeedback());
                    qa.setEvaluatedByAi(true);
                    qa.setEvaluationStatus(EvaluationStatus.AI_EVALUATED);
                    totalScore.addAndGet(aiResult.getMarksAwarded());
                } catch (Exception e) {
                    qa.setMarksAwarded(0.0);
                    qa.setAiFeedback("AI evaluation failed: " + e.getMessage() + ". Needs manual review.");
                    qa.setEvaluatedByAi(false);
                    qa.setEvaluationStatus(EvaluationStatus.PENDING);
                }

            } else if (question.getType() == QuestionType.CODING) {
                // Evaluate coding question test cases via coding-labs-service compiler client
                List<CodingTestCase> testCases = question.getCodingTestCases();
                String userCode = qa.getCodeSubmission() != null ? qa.getCodeSubmission() : "";

                // Map language string to coding-labs-service Language enum name
                String languageName = "PYTHON";
                if (qa.getLanguage() != null) {
                    languageName = switch (qa.getLanguage().toLowerCase().trim()) {
                        case "java" -> "JAVA";
                        case "cpp", "c++" -> "CPP";
                        case "c" -> "C";
                        case "javascript", "js", "node" -> "JAVASCRIPT";
                        case "typescript", "ts" -> "TYPESCRIPT";
                        case "go", "golang" -> "GO";
                        case "rust", "rs" -> "RUST";
                        case "sql" -> "SQL";
                        case "python", "python3", "py" -> "PYTHON";
                        default -> "PYTHON";
                    };
                }

                int passed = 0;
                for (CodingTestCase tc : testCases) {
                    PracticeRunRequest prReq = PracticeRunRequest.builder()
                            .code(userCode)
                            .language(languageName)
                            .stdin(tc.getInput())
                            .build();

                    RunResultDTO runResult = null;
                    try {
                        runResult = codingLabClient.practiceRun(prReq);
                    } catch (Exception ex) {
                        log.error("Failed to run code for exam question {} testcase {} via Feign: {}",
                                question.getId(), tc.getId(), ex.getMessage());
                    }

                    boolean accepted = false;
                    if (runResult != null && runResult.getError() == null) {
                        String actual = runResult.getOutput() != null ? runResult.getOutput() : "";
                        String expected = tc.getExpectedOutput() != null ? tc.getExpectedOutput() : "";
                        accepted = normalizeOutput(actual).equals(normalizeOutput(expected));
                    }

                    if (accepted) passed++;
                }

                double totalMarks = examQuestionRepository
                        .findByExamIdAndQuestionId(exam.getId(), question.getId())
                        .map(eq -> eq.getMarks() != null ? eq.getMarks().doubleValue() : 0.0)
                        .orElse(0.0);

                double perCase = testCases.isEmpty() ? 0.0 : totalMarks / testCases.size();
                double awarded = passed * perCase;

                qa.setIsCorrect(!testCases.isEmpty() && passed == testCases.size());
                qa.setMarksAwarded(awarded);
                qa.setEvaluatedByAi(true);
                qa.setEvaluationStatus(EvaluationStatus.AI_EVALUATED);
                totalScore.addAndGet(awarded);
            }

            qa.setCreatedAt(LocalDateTime.now());
            qa.setUpdatedAt(LocalDateTime.now());
        }

        attempt.setScore(totalScore.get());
        if (attempt.getStatus() != ExamAttemptStatus.EXPIRED) {
            attempt.setStatus(ExamAttemptStatus.SUBMITTED);
        }
        attempt.setSubmittedAt(LocalDateTime.now());
        attempt.setUpdatedAt(LocalDateTime.now());

        ExamAttempt savedAttempt = examAttemptRepository.save(attempt);

        double percentage = exam.getTotalMarks() != null && exam.getTotalMarks() > 0
                ? (totalScore.get() * 100.0 / exam.getTotalMarks()) : 0.0;
        double passingThreshold = exam.getPassingPercentage() != null ? exam.getPassingPercentage() : 40.0;
        boolean passed = percentage >= passingThreshold;

        ExamResult result = examResultRepository.findByExamIdAndUserId(exam, savedAttempt.getUserId())
                .orElse(new ExamResult());

        int oldXpEarned = result.getXpEarned() != null ? result.getXpEarned() : 0;
        int examXp = exam.getXp() != null ? exam.getXp() : 100;
        int examTotalMarks = exam.getTotalMarks() != null && exam.getTotalMarks() > 0 ? exam.getTotalMarks() : 100;
        int newXpEarned = (int) Math.round((totalScore.get() / examTotalMarks) * examXp);

        result.setExamId(exam);
        result.setUserId(savedAttempt.getUserId());
        result.setScore(savedAttempt.getScore());
        result.setPercentage(percentage);
        result.setSubmittedAt(savedAttempt.getSubmittedAt());
        result.setStatus(passed ? ExamResultStatus.PASSED : ExamResultStatus.FAILED);
        result.setXpEarned(newXpEarned);

        examResultRepository.save(result);

        int xpDiff = newXpEarned - oldXpEarned;
        if (xpDiff != 0) {
            try {
                userClient.updateUserXp(savedAttempt.getUserId(), xpDiff);
            } catch (Exception e) {
                log.error("Failed to update user XP in user-service via Feign: {}", e.getMessage());
            }
        }

        return ExamAttemptMapper.toResponseDTO(savedAttempt);
    }

    @Override
    public List<ExamResultResponseDTO> getAttemptsByUser(Long examId, Long userId) {
        return examAttemptRepository.findByExamIdAndUserId(examId, userId)
                .stream()
                .map(ExamAttemptMapper::toResultDTO)
                .toList();
    }

    @Override
    public ExamAttemptResponseDTO getAttemptById(Long attemptId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new EntityNotFoundException("Attempt not found"));
        return ExamAttemptMapper.toResponseDTO(attempt);
    }

    @Override
    public ExamResultResponseDTO getResultByAttemptId(Long attemptId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new EntityNotFoundException("Attempt not found"));
        return ExamAttemptMapper.toResultDTO(attempt);
    }

    @Transactional
    public void overrideQuestionMarks(Long attemptId, InstructorReviewDTO reviewDTO) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new EntityNotFoundException("Attempt not found"));

        QuestionAttempt qa = attempt.getQuestionAttempts().stream()
                .filter(q -> q.getId().equals(reviewDTO.getQuestionAttemptId()))
                .findFirst()
                .orElseThrow(() -> new EntityNotFoundException("Question attempt not found"));

        qa.setInstructorMarks(reviewDTO.getInstructorMarks());
        qa.setInstructorFeedback(reviewDTO.getInstructorFeedback());
        qa.setReviewedByInstructor(true);
        qa.setMarksAwarded(reviewDTO.getInstructorMarks());

        qa.setUpdatedAt(LocalDateTime.now());
        examAttemptRepository.save(attempt);

        updateExamResult(attempt);
    }

    private void updateExamResult(ExamAttempt attempt) {
        double score = attempt.getQuestionAttempts().stream()
                .mapToDouble(QuestionAttempt::getMarksAwarded)
                .sum();

        double percentage = attempt.getExam().getTotalMarks() != null && attempt.getExam().getTotalMarks() > 0
                ? (score * 100.0 / attempt.getExam().getTotalMarks())
                : 0.0;

        double passingThreshold = attempt.getExam().getPassingPercentage() != null
                ? attempt.getExam().getPassingPercentage() : 40.0;
        boolean passed = percentage >= passingThreshold;

        ExamResult result = examResultRepository.findByExamIdAndUserId(
                        attempt.getExam(), attempt.getUserId())
                .orElse(new ExamResult());

        int oldXpEarned = result.getXpEarned() != null ? result.getXpEarned() : 0;
        Exam exam = attempt.getExam();
        int examXp = exam.getXp() != null ? exam.getXp() : 100;
        int examTotalMarks = exam.getTotalMarks() != null && exam.getTotalMarks() > 0 ? exam.getTotalMarks() : 100;
        int newXpEarned = (int) Math.round((score / examTotalMarks) * examXp);

        result.setExamId(attempt.getExam());
        result.setUserId(attempt.getUserId());
        result.setScore(score);
        result.setPercentage(percentage);
        result.setSubmittedAt(attempt.getSubmittedAt());
        result.setStatus(passed ? ExamResultStatus.PASSED : ExamResultStatus.FAILED);
        result.setXpEarned(newXpEarned);

        examResultRepository.save(result);

        int xpDiff = newXpEarned - oldXpEarned;
        if (xpDiff != 0) {
            try {
                userClient.updateUserXp(attempt.getUserId(), xpDiff);
            } catch (Exception e) {
                log.error("Failed to update user XP in user-service via Feign: {}", e.getMessage());
            }
        }
    }

        public List<ExamResultDTO> getUserExamResults(Long userId) {
            return examResultRepository.findByUserId(userId).stream()
                    .map(attempt -> ExamResultDTO.builder()
                            .examId(attempt.getExamId().getId())
                            .userId(attempt.getUserId())
                            .score(attempt.getScore())
                            .status(String.valueOf(attempt.getStatus()))
                            .examTitle(attempt.getExamId().getTitle())
                            .examType(String.valueOf(attempt.getExamId().getType()))
                            .build())
                    .toList();
        }

    @Override
    public List<ExamResultReportDTO> getResultsByExam(Long examId) {
        return examResultRepository.findByExamId(examId).stream()
                .map(result -> {
                    // Resolve student info from user-service via Feign
                    String studentName  = null;
                    String studentEmail = null;
                    try {
                        UserResponseDTO user = userClient.getUserById(result.getUserId());
                        if (user != null) {
                            studentName  = user.getName();
                            studentEmail = user.getEmail();
                        }
                    } catch (Exception e) {
                        log.warn("Could not fetch user info for userId={}: {}", result.getUserId(), e.getMessage());
                    }

                    // Look up the most recent attempt for proctoring data
                    ExamAttempt latestAttempt = examAttemptRepository
                            .findTopByExamIdAndUserIdOrderByCreatedAtDesc(examId, result.getUserId())
                            .orElse(null);

                    return ExamResultReportDTO.builder()
                            .examId(result.getExamId().getId())
                            .userId(result.getUserId())
                            .attemptId(latestAttempt != null ? latestAttempt.getId() : null)
                            .studentName(studentName)
                            .studentEmail(studentEmail)
                            .score(result.getScore())
                            .percentage(result.getPercentage())
                            .status(result.getStatus() != null ? result.getStatus().name() : null)
                            .submittedAt(result.getSubmittedAt())
                            .tabSwitchCount(latestAttempt != null ? latestAttempt.getTabSwitchCount() : null)
                            .faceViolationCount(latestAttempt != null ? latestAttempt.getFaceViolationCount() : null)
                            .voiceViolationCount(latestAttempt != null ? latestAttempt.getVoiceViolationCount() : null)
                            .terminated(latestAttempt != null ? latestAttempt.isTerminated() : null)
                            .terminationReason(latestAttempt != null ? latestAttempt.getTerminationReason() : null)
                            .build();
                })
                .toList();
    }


    @Override
    public boolean isExamsCleared(Long userId, String courseId) {
        List<Exam> exams = examRepository.findByCourseId(courseId);
        if (exams == null || exams.isEmpty()) {
            return true;
        }
        for (Exam exam : exams) {
            java.util.Optional<ExamResult> resultOpt = examResultRepository.findByExamIdAndUserId(exam, userId);
            if (resultOpt.isEmpty() || resultOpt.get().getStatus() != com.lms.examservice.enums.ExamResultStatus.PASSED) {
                return false;
            }
        }
        return true;
    }
}
