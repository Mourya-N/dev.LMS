package com.lms.forumservice.dto.request;

import lombok.Data;

@Data
public class ForumReplyRequestDto {
    private Long createdById;
    private String content;
}

