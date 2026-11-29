package com.lms.examservice.dto;

import com.lms.examservice.enums.DifficultyLevel;
import com.lms.examservice.enums.QuestionType;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class QuestionResponseDTO {
    private Long id;
    private String title;
    private String description;
    private QuestionType type;
    private DifficultyLevel difficulty;
    private String topic;
    private List<String> tags;
    private List<OptionDTO> options;
    private String keyAnswer;
    private List<CodingTestCaseDTO> codingTestCases;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String organizationId;
    private String createdBy;
    private Long questionBankId;
    private Integer marks;
}
