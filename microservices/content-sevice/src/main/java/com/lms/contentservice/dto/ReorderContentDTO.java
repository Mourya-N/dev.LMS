package com.lms.contentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReorderContentDTO {
    private String contentId;
    private String targetSectionId;
    private Integer targetIndex;
}
