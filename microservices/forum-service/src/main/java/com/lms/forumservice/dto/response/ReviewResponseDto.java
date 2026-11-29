package com.lms.forumservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewResponseDto {
    private Long id;
    private String courseId;
    private Long studentId;
    private String studentName;
    private Integer rating;
    private String comment;
    private String adminReply;
    private LocalDateTime createdAt;
    private LocalDateTime repliedAt;
}
