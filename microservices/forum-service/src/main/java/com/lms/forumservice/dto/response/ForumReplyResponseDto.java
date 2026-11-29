package com.lms.forumservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ForumReplyResponseDto {
    private Long id;
    private String content;
    private Long createdById;
    private String createdByName;
    private String profilePictureUrl;
    private int upvotes;
    private int downvotes;
    private LocalDateTime createdAt;
}

