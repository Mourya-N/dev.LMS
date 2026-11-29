package com.lms.forumservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ForumCommentResponseDto {
    private Long id;
    private String content;
    private Long createdById;
    private String createdByName;
    private String profilePictureUrl;
    private LocalDateTime createdAt;
}

