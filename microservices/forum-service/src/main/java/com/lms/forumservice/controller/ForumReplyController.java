package com.lms.forumservice.controller;

import com.lms.forumservice.dto.request.ForumReplyRequestDto;
import com.lms.forumservice.dto.response.ForumReplyResponseDto;
import com.lms.forumservice.model.ForumReply;
import com.lms.forumservice.service.ForumReplyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;


@RestController
@RequestMapping("/api/forum/replies")
@RequiredArgsConstructor
public class ForumReplyController {

    private final ForumReplyService replyService;

    @PostMapping("/thread/{threadId}")
    public ResponseEntity<ForumReplyResponseDto> addReply(
            @PathVariable Long threadId,
            @RequestBody ForumReplyRequestDto dto
    ) {
        return ResponseEntity.ok(replyService.addReply(threadId, dto));
    }

    @GetMapping("/thread/{threadId}")
    public ResponseEntity<List<ForumReplyResponseDto>> getRepliesByThread(@PathVariable Long threadId) {
        return ResponseEntity.ok(replyService.getRepliesByThreadId(threadId));
    }

    @PostMapping("/{replyId}/vote")
    public ResponseEntity<ForumReplyResponseDto> voteReply(
            @PathVariable Long replyId,
            @RequestParam Long userId,
            @RequestParam boolean upvote
    ) {
        return ResponseEntity.ok(replyService.voteReply(replyId, userId, upvote));
    }

    @PutMapping("/{replyId}")
    public ResponseEntity<ForumReplyResponseDto> updateReply(
            @PathVariable Long replyId,
            @RequestParam Long userId,
            @RequestBody String newContent
    ) {
        return ResponseEntity.ok(replyService.updateReply(replyId, userId, newContent));
    }

    @DeleteMapping("/reply/{replyId}")
    public ResponseEntity<Void> deleteReply(
            @PathVariable Long replyId,
            @RequestParam Long userId
    ) {
        replyService.deleteReply(replyId, userId);
        return ResponseEntity.noContent().build();
    }

}


