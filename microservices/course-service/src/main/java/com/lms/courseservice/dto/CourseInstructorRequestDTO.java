package com.lms.courseservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseInstructorRequestDTO {
    @NotBlank
    private String courseId;

    @NotBlank
    private String name;

    private String bio;
    private String profileImageUrl;
}
