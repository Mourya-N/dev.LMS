package com.lms.communityservice.controller;

import com.lms.communityservice.dto.CommentRequest;
import com.lms.communityservice.dto.CommentResponse;
import com.lms.communityservice.service.CommunityPostService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/community/posts/{postId}/comments")
public class CommentController {

    @Autowired
    private CommunityPostService postService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable("postId") Long postId,
            @RequestBody CommentRequest request,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        CommentResponse comment = postService.addComment(postId, request, userId);
        return ResponseEntity.ok(comment);
    }
}
