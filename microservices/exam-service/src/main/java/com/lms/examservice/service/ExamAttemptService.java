package com.lms.examservice.service;

import com.lms.examservice.dto.*;

import java.util.List;
import java.util.Map;

public interface ExamAttemptService {

    ExamAttemptResponseDTO submitAttempt(ExamAttemptRequestDTO request);

    List<ExamResultResponseDTO> getAttemptsByUser(Long examId, Long userId);

    ExamAttemptResponseDTO getAttemptById(Long attemptId);

    ExamResultResponseDTO getResultByAttemptId(Long attemptId);


    void overrideQuestionMarks(Long attemptId, InstructorReviewDTO reviewDTO);
    List<ExamResultDTO> getUserExamResults(Long userId);
    List<ExamResultReportDTO> getResultsByExam(Long examId);
    boolean isExamsCleared(Long userId, String courseId);
}
