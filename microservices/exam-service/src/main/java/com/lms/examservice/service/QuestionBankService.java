package com.lms.examservice.service;

import com.lms.examservice.dto.QuestionBankRequestDTO;
import com.lms.examservice.dto.QuestionBankResponseDTO;

import java.util.List;

public interface QuestionBankService {
    QuestionBankResponseDTO createQuestionBank(QuestionBankRequestDTO request);
    QuestionBankResponseDTO updateQuestionBank(Long id, QuestionBankRequestDTO request);
    QuestionBankResponseDTO getQuestionBankById(Long id);
    List<QuestionBankResponseDTO> getAllQuestionBanks(List<String> courseIds, String type);
    void deleteQuestionBank(Long id);
}
