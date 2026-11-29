package com.lms.forumservice.controller;

import com.lms.forumservice.dto.request.VoteRequestDto;
import com.lms.forumservice.dto.response.VoteResponseDto;
import com.lms.forumservice.service.ForumVoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/forum/votes")
@RequiredArgsConstructor
public class ForumVoteController {

    private final ForumVoteService voteService;

    @PostMapping("/reply/{replyId}")
    public ResponseEntity<VoteResponseDto> voteReply(
            @PathVariable Long replyId,
            @RequestBody VoteRequestDto dto
    ) {
        return ResponseEntity.ok(voteService.voteReply(replyId, dto));
    }
}

