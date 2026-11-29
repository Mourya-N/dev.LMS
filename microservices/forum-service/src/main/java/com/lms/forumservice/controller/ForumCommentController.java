package com.lms.forumservice.controller;

import com.lms.forumservice.dto.request.ForumCommentRequestDto;
import com.lms.forumservice.dto.response.ForumCommentResponseDto;
import com.lms.forumservice.service.ForumCommentService;
import com.lms.forumservice.service.ForumReplyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/forum/comments")
@RequiredArgsConstructor
public class ForumCommentController {

    private final ForumCommentService commentService;

    @PostMapping("/reply/{replyId}")
    public ResponseEntity<ForumCommentResponseDto> addComment(
            @PathVariable Long replyId,
            @RequestBody ForumCommentRequestDto dto
    ) {
        return ResponseEntity.ok(commentService.addComment(replyId, dto));
    }

    @GetMapping("/reply/{replyId}")
    public ResponseEntity<List<ForumCommentResponseDto>> getCommentsByReply(
            @PathVariable Long replyId
    ) {
        return ResponseEntity.ok(commentService.getCommentsByReply(replyId));
    }

    @PutMapping("/{commentId}")
    public ResponseEntity<ForumCommentResponseDto> updateComment(
            @PathVariable Long commentId,
            @RequestParam Long userId,
            @RequestBody String newContent
    ) {
        return ResponseEntity.ok(commentService.updateComment(commentId, userId, newContent));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long commentId,
            @RequestParam Long userId
    ) {
        commentService.deleteComment(commentId, userId);
        return ResponseEntity.noContent().build();
    }

}

