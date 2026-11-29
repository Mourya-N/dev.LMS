package com.lms.examservice.mapper;


import com.lms.examservice.dto.CodingTestCaseDTO;
import com.lms.examservice.dto.OptionDTO;
import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.dto.QuestionResponseDTO;
import com.lms.examservice.enums.QuestionType;
import com.lms.examservice.model.CodingTestCase;
import com.lms.examservice.model.Option;
import com.lms.examservice.model.Question;

import java.util.stream.Collectors;

public class QuestionMapper {

    public static Question toEntity(QuestionRequestDTO dto) {
        Question question = Question.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .type(dto.getType())
                .difficulty(dto.getDifficulty())
                .topic(dto.getTopic())
                .createdBy(dto.getCreatedBy())
                .organizationId(dto.getOrganizationId())
                .tags(dto.getTags())
                .keyAnswer(dto.getKeyAnswer())
                .marks(dto.getMarks())
                .build();


        question.setKeyAnswer(dto.getKeyAnswer());

        if (dto.getOptions() != null) {
            question.setOptions(dto.getOptions().stream()
                    .map(opt -> Option.builder()
                            .id(opt.getId())
                            .optionText(opt.getOptionText())
                            .correct(opt.isCorrect())
                            .question(question)
                            .build())
                    .collect(Collectors.toList()));
        }

        if (dto.getCodingTestCases() != null) {
            question.setCodingTestCases(dto.getCodingTestCases().stream()
                    .map(tc -> CodingTestCase.builder()
                            .input(tc.getInput())
                            .expectedOutput(tc.getExpectedOutput())
                            .isSample(tc.isSample())
                            .question(question)
                            .build())
                    .collect(Collectors.toList()));
        }

        return question;
    }


    public static QuestionResponseDTO toResponseDTO(Question question) {
        QuestionResponseDTO dto = new QuestionResponseDTO();
        dto.setId(question.getId());
        dto.setTitle(question.getTitle());
        dto.setDescription(question.getDescription());
        dto.setType(question.getType());
        dto.setDifficulty(question.getDifficulty());
        dto.setTopic(question.getTopic());
        dto.setTags(question.getTags());
        dto.setCreatedAt(question.getCreatedAt());
        dto.setUpdatedAt(question.getUpdatedAt());
        dto.setKeyAnswer(question.getKeyAnswer());
        dto.setOrganizationId(question.getOrganizationId());
        dto.setCreatedBy(question.getCreatedBy());
        if (question.getQuestionBank() != null) {
            dto.setQuestionBankId(question.getQuestionBank().getId());
        }
        dto.setMarks(question.getMarks());

        if (question.getType() == QuestionType.LONG_ANSWER) {
            dto.setKeyAnswer(question.getKeyAnswer());
        }

        if (question.getOptions() != null) {
            dto.setOptions(question.getOptions().stream()
                    .map(opt -> {
                        OptionDTO o = new OptionDTO();
                        o.setId(opt.getId());
                        o.setOptionText(opt.getOptionText());
                        o.setCorrect(opt.isCorrect());
                        return o;
                    }).collect(Collectors.toList()));
        }

        if (question.getCodingTestCases() != null) {
            dto.setCodingTestCases(question.getCodingTestCases().stream()
                    .map(tc -> {
                        CodingTestCaseDTO t = new CodingTestCaseDTO();
                        t.setInput(tc.getInput());
                        t.setExpectedOutput(tc.getExpectedOutput());
                        t.setSample(tc.isSample());
                        return t;
                    }).collect(Collectors.toList()));
        }

        return dto;
    }
}
