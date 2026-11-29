package com.lms.examservice.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class QuestionBankResponseDTO {
    private Long id;
    private String name;
    private String description;
    private String organizationId;
    private String courseId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<QuestionResponseDTO> questions;
}
