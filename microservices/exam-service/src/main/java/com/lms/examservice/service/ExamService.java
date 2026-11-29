package com.lms.examservice.service;

import com.lms.examservice.dto.ExamRequestDTO;
import com.lms.examservice.dto.ExamResponseDTO;

import java.util.List;

public interface ExamService {
    ExamResponseDTO createExam(ExamRequestDTO dto);
    ExamResponseDTO updateExam(Long id, ExamRequestDTO examRequestDTO);
    ExamResponseDTO getExamById(Long id);
    List<ExamResponseDTO> getExamByCreatedBy(String id);
    List<ExamResponseDTO> getAllExams();
    void deleteExam(Long id);
    List<ExamResponseDTO> getAvailableExams();
    void validateExamAccess(Long examId, Long userId);
}
