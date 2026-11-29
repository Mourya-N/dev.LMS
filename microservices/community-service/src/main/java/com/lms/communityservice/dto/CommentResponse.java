package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommentResponse {
    private Long id;
    private Long postId;
    private String content;
    private String createdById;
    private String createdByName;
    private String createdByInitials;
    private String profilePictureUrl;
    private String role;
    private LocalDateTime createdAt;
}
