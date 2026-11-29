package com.lms.courseservice.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseFAQResponseDTO {
    private String id;
    private String courseId;
    private String question;
    private String answer;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
