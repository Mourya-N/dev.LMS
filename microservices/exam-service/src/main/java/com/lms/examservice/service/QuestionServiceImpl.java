package com.lms.examservice.service;

import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.dto.QuestionResponseDTO;
import com.lms.examservice.enums.QuestionType;
import com.lms.examservice.mapper.QuestionMapper;
import com.lms.examservice.model.Question;
import com.lms.examservice.model.QuestionBank;
import com.lms.examservice.repository.QuestionRepository;
import com.lms.examservice.repository.QuestionBankRepository;
import com.lms.examservice.service.QuestionService;
import com.lms.examservice.util.SecurityUtils;
import com.lms.examservice.service.ManualQuestionParserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityNotFoundException;

import java.time.LocalDateTime;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuestionServiceImpl implements QuestionService {

    private final QuestionRepository questionRepository;
    private final QuestionBankRepository questionBankRepository;
    private final FileExtractionService fileExtractionService;
    private final ManualQuestionParserService manualQuestionParserService;

    @Override
    public QuestionResponseDTO createQuestion(QuestionRequestDTO request) {
        Question question = QuestionMapper.toEntity(request);
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId == null) {
            orgId = request.getOrganizationId();
        }
        if (orgId == null) {
            orgId = request.getCreatedBy(); // Fallback
        }
        question.setOrganizationId(orgId);
        if (request.getCreatedBy() != null) {
            question.setCreatedBy(request.getCreatedBy());
        } else {
            question.setCreatedBy(orgId);
        }
        if (request.getQuestionBankId() != null) {
            QuestionBank bank = questionBankRepository.findById(request.getQuestionBankId())
                    .orElseThrow(() -> new EntityNotFoundException("QuestionBank not found with id: " + request.getQuestionBankId()));
            question.setQuestionBank(bank);
        }
        return QuestionMapper.toResponseDTO(questionRepository.save(question));
    }

    @Override
    @Transactional
    public List<QuestionResponseDTO> createQuestions(List<QuestionRequestDTO> requests) {
        return requests.stream()
                .map(this::createQuestion)
                .collect(Collectors.toList());
    }

    @Override
    public QuestionResponseDTO updateQuestion(Long id, QuestionRequestDTO dto) {
        Question existing = questionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Question not found with id: " + id));

        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(existing.getOrganizationId())) {
            throw new EntityNotFoundException("Question not found or access denied");
        }

        //  update fields
        existing.setTitle(dto.getTitle());
        existing.setDescription(dto.getDescription());
        existing.setType(dto.getType());
        existing.setDifficulty(dto.getDifficulty());
        existing.setTopic(dto.getTopic());
        existing.setTags(dto.getTags());
        existing.setMarks(dto.getMarks());
        if (dto.getCreatedBy() != null) {
            existing.setCreatedBy(dto.getCreatedBy());
        }
        if (dto.getOrganizationId() != null) {
            existing.setOrganizationId(dto.getOrganizationId());
        }
        existing.setUpdatedAt(LocalDateTime.now());

        if (dto.getQuestionBankId() != null) {
            QuestionBank bank = questionBankRepository.findById(dto.getQuestionBankId())
                    .orElseThrow(() -> new EntityNotFoundException("QuestionBank not found with id: " + dto.getQuestionBankId()));
            existing.setQuestionBank(bank);
        } else {
            existing.setQuestionBank(null);
        }

        // update options
        if (dto.getOptions() != null) {
            existing.getOptions().clear();
            existing.getOptions().addAll(
                    QuestionMapper.toEntity(dto).getOptions()
            );
            existing.getOptions().forEach(opt -> opt.setQuestion(existing));
        }

        //  update coding test cases
        if (dto.getCodingTestCases() != null) {
            existing.getCodingTestCases().clear();
            existing.getCodingTestCases().addAll(
                    QuestionMapper.toEntity(dto).getCodingTestCases()
            );
            existing.getCodingTestCases().forEach(tc -> tc.setQuestion(existing));
        }

        Question updated = questionRepository.save(existing);

        return QuestionMapper.toResponseDTO(updated);
    }

    @Override
    public QuestionResponseDTO getQuestionById(Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        if (orgId != null && !SecurityUtils.isSuperAdmin() && !orgId.equals(question.getOrganizationId())) {
            throw new RuntimeException("Question not found or access denied");
        }
        return QuestionMapper.toResponseDTO(question);
    }

    @Override
    public List<QuestionResponseDTO> getAllQuestions(String topic, String difficulty, String type, Long questionBankId) {
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        List<Question> questions;
        if (orgId == null || SecurityUtils.isSuperAdmin()) {
            questions = questionRepository.findAll();
        } else {
            questions = questionRepository.findAllByOrganizationId(orgId);
        }

        return questions.stream()
                .filter(q -> (topic == null || q.getTopic().equalsIgnoreCase(topic)) &&
                        (difficulty == null || q.getDifficulty().name().equalsIgnoreCase(difficulty)) &&
                        (type == null || q.getType().name().equalsIgnoreCase(type)) &&
                        (questionBankId == null || (q.getQuestionBank() != null && q.getQuestionBank().getId().equals(questionBankId))))
                .map(QuestionMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<QuestionResponseDTO> getQuestionsByType(QuestionType type) {
        String orgId = SecurityUtils.getCurrentUserOrganizationId();
        List<Question> questions;
        if (orgId == null || SecurityUtils.isSuperAdmin()) {
            questions = questionRepository.findByType(type);
        } else {
            questions = questionRepository.findByTypeAndOrganizationId(type, orgId);
        }
        return questions.stream()
                .map(QuestionMapper::toResponseDTO)
                .collect(Collectors.toList());
    }


    @Override
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void bulkAllotMarks(Long questionBankId, Integer marks) {
        List<Question> questions = questionRepository.findAllByQuestionBankId(questionBankId);
        for (Question q : questions) {
            q.setMarks(marks);
        }
        questionRepository.saveAll(questions);
    }

    @Override
    @Transactional
    public List<QuestionResponseDTO> bulkUploadFile(org.springframework.web.multipart.MultipartFile file, Long questionBankId) {
        try {
            String extractedText = fileExtractionService.extractText(file);
            List<QuestionRequestDTO> questions = manualQuestionParserService.parse(extractedText);
            if (questions.isEmpty()) {
                throw new IllegalArgumentException(
                    "No questions could be parsed from the uploaded file. " +
                    "Please ensure the file follows the expected format.");
            }
            if (questionBankId != null) {
                for (QuestionRequestDTO q : questions) {
                    q.setQuestionBankId(questionBankId);
                }
            }
            return createQuestions(questions);
        } catch (IllegalArgumentException e) {
            throw e; // let GlobalExceptionHandler return 400
        } catch (Exception e) {
            throw new RuntimeException("Error during bulk file upload and processing: " + e.getMessage(), e);
        }
    }
}
