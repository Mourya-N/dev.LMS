package com.lms.examservice.dto;

import com.lms.examservice.enums.DifficultyLevel;
import com.lms.examservice.enums.QuestionType;
import lombok.Data;

import java.util.List;

@Data
public class QuestionRequestDTO {
    private String title;
    private String description;
    private QuestionType type;
    private DifficultyLevel difficulty;
    private String topic;
    private List<String> tags;
    private List<OptionDTO> options; // MCQ only
    private List<CodingTestCaseDTO> codingTestCases; // Coding only
    private String createdBy;
    private String keyAnswer;
    private String organizationId;
    private Long questionBankId;
    private Integer marks;
}
