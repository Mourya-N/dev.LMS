package com.lms.courseservice.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BulkCourseUploadResponseDTO {
    private int totalProcessed;
    private int successCount;
    private int errorCount;
    private List<String> errors;
    private List<CourseResponseDTO> courses;
}