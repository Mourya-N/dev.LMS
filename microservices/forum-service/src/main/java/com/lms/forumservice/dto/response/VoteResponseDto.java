package com.lms.forumservice.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VoteResponseDto {
    private Long replyId;
    private Long upvotes;
    private Long downvotes;
}
