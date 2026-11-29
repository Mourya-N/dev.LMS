package com.lms.courseservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseFAQRequestDTO {
    @NotBlank
    private String courseId;

    @NotBlank
    private String question;

    @NotBlank
    private String answer;
}
