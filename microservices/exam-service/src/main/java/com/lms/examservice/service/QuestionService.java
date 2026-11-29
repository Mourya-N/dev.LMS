package com.lms.examservice.service;

import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.dto.QuestionResponseDTO;
import com.lms.examservice.enums.QuestionType;

import java.util.List;

public interface QuestionService {
    QuestionResponseDTO createQuestion(QuestionRequestDTO request);
    List<QuestionResponseDTO> createQuestions(List<QuestionRequestDTO> requests);
    QuestionResponseDTO updateQuestion(Long id, QuestionRequestDTO dto);
    QuestionResponseDTO getQuestionById(Long id);
    List<QuestionResponseDTO> getAllQuestions(String topic, String difficulty, String type, Long questionBankId);
    List<QuestionResponseDTO> getQuestionsByType(QuestionType type);
    void deleteQuestion(Long id);
    void bulkAllotMarks(Long questionBankId, Integer marks);
    List<QuestionResponseDTO> bulkUploadFile(org.springframework.web.multipart.MultipartFile file, Long questionBankId);
}
