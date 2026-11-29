package com.lms.forumservice.dto.request;

import lombok.Data;

@Data
public class VoteRequestDto {
    private Long userId;   // voter
    private boolean upvote; // true = upvote, false = downvote
}
