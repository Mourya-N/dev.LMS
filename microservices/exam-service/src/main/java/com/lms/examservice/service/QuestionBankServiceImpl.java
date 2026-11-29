package com.lms.examservice.service;

import com.lms.examservice.dto.QuestionBankRequestDTO;
import com.lms.examservice.dto.QuestionBankResponseDTO;
import com.lms.examservice.mapper.QuestionMapper;
import com.lms.examservice.model.QuestionBank;
import com.lms.examservice.repository.QuestionBankRepository;
import com.lms.examservice.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuestionBankServiceImpl implements QuestionBankService {

    private final QuestionBankRepository questionBankRepository;
    private final com.lms.examservice.client.AssignmentClient assignmentClient;

    @Override
    public QuestionBankResponseDTO createQuestionBank(QuestionBankRequestDTO request) {
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            orgId = "10"; // Default fallback
        }

        QuestionBank bank = QuestionBank.builder()
                .name(request.getName())
                .description(request.getDescription())
                .organizationId(orgId)
                .courseId(request.getCourseId())
                .build();

        return toResponseDTO(questionBankRepository.save(bank));
    }

    @Override
    public QuestionBankResponseDTO updateQuestionBank(Long id, QuestionBankRequestDTO request) {
        QuestionBank bank = questionBankRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("QuestionBank not found with id: " + id));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(bank.getOrganizationId())) {
            throw new EntityNotFoundException("QuestionBank not found or access denied");
        }

        bank.setName(request.getName());
        bank.setDescription(request.getDescription());
        bank.setUpdatedAt(LocalDateTime.now());

        return toResponseDTO(questionBankRepository.save(bank));
    }

    @Override
    public QuestionBankResponseDTO getQuestionBankById(Long id) {
        QuestionBank bank = questionBankRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("QuestionBank not found with id: " + id));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(bank.getOrganizationId())) {
            throw new EntityNotFoundException("QuestionBank not found or access denied");
        }

        return toResponseDTO(bank);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<QuestionBankResponseDTO> getAllQuestionBanks(List<String> courseIds, String type) {
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        List<QuestionBank> banks;

        boolean hasCourseIds = courseIds != null && !courseIds.isEmpty() && courseIds.stream().anyMatch(id -> id != null && !id.trim().isEmpty());

        if (orgId == null || SecurityUtils.isSuperAdmin()) {
            if (hasCourseIds) {
                List<String> filteredIds = courseIds.stream()
                        .filter(id -> id != null && !id.trim().isEmpty())
                        .collect(Collectors.toList());
                banks = questionBankRepository.findAllByCourseIdIn(filteredIds);
            } else {
                banks = questionBankRepository.findAll();
            }
        } else {
            if (hasCourseIds) {
                List<String> filteredIds = courseIds.stream()
                        .filter(id -> id != null && !id.trim().isEmpty())
                        .collect(Collectors.toList());
                banks = questionBankRepository.findAllByOrganizationIdAndCourseIdIn(orgId, filteredIds);
            } else {
                banks = questionBankRepository.findAllByOrganizationId(orgId);
            }
        }

        if (type != null && !type.trim().isEmpty() && !"ALL".equalsIgnoreCase(type)) {
            List<Long> assignmentBankIds = java.util.Collections.emptyList();
            try {
                assignmentBankIds = assignmentClient.getAssignmentQuestionBankIds();
                if (assignmentBankIds == null) {
                    assignmentBankIds = java.util.Collections.emptyList();
                }
            } catch (Exception e) {
                System.err.println("Failed to fetch assignment question bank IDs: " + e.getMessage());
            }

            final List<Long> finalAssignmentBankIds = assignmentBankIds;
            if ("ASSIGNMENT".equalsIgnoreCase(type)) {
                banks = banks.stream()
                        .filter(b -> finalAssignmentBankIds.contains(b.getId()))
                        .collect(Collectors.toList());
            } else if ("EXAM".equalsIgnoreCase(type)) {
                banks = banks.stream()
                        .filter(b -> !finalAssignmentBankIds.contains(b.getId()))
                        .collect(Collectors.toList());
            }
        }

        return banks.stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteQuestionBank(Long id) {
        QuestionBank bank = questionBankRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("QuestionBank not found with id: " + id));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(bank.getOrganizationId())) {
            throw new EntityNotFoundException("QuestionBank not found or access denied");
        }

        questionBankRepository.delete(bank);
    }

    private QuestionBankResponseDTO toResponseDTO(QuestionBank bank) {
        QuestionBankResponseDTO dto = new QuestionBankResponseDTO();
        dto.setId(bank.getId());
        dto.setName(bank.getName());
        dto.setDescription(bank.getDescription());
        dto.setOrganizationId(bank.getOrganizationId());
        dto.setCourseId(bank.getCourseId());
        dto.setCreatedAt(bank.getCreatedAt());
        dto.setUpdatedAt(bank.getUpdatedAt());
        if (bank.getQuestions() != null) {
            dto.setQuestions(bank.getQuestions().stream()
                    .map(QuestionMapper::toResponseDTO)
                    .collect(Collectors.toList()));
        }
        return dto;
    }
}
