package com.lms.assignmentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentQuestionDTO {
    private Long id;
    private String contentId;
    private String title;
    private String description;
    private String keyAnswer;
    private String type;
    private String difficulty;
    private Integer timer;
    private Double marks;
    private List<AssignmentOptionDTO> options;
    private boolean published;
    private Long questionBankId;
}
