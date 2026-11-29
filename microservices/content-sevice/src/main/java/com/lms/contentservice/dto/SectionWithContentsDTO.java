package com.lms.contentservice.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class SectionWithContentsDTO {
    private String sectionId;
    private String sectionTitle;
    private Integer sequenceNumber;
    private String notesUrl;
    private List<ContentResponseDTO> contents;
}

