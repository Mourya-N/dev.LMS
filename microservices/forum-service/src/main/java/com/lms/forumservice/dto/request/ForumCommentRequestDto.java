package com.lms.forumservice.dto.request;

import lombok.Data;

@Data
public class ForumCommentRequestDto {
    private String content;
    private Long createdById;
}
