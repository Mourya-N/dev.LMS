package com.lms.courseservice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseReviewRequestDTO {
    @NotBlank
    private String courseId;

    @NotBlank
    private String studentId;

    private String comment;

    @Min(1)
    @Max(5)
    private int rating;
}
