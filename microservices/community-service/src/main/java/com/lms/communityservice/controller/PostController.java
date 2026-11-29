package com.lms.communityservice.controller;

import com.lms.communityservice.dto.FeedPostResponse;
import com.lms.communityservice.dto.PostRequest;
import com.lms.communityservice.model.CommunityPost;
import com.lms.communityservice.service.CommunityPostService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/posts")
public class PostController {

    @Autowired
    private CommunityPostService postService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<CommunityPost> createPost(
            @RequestBody PostRequest request,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        String orgId = jwtUtil.extractOrgId(token);
        CommunityPost post = postService.createPost(request, userId, orgId);
        return ResponseEntity.ok(post);
    }

    @GetMapping
    public ResponseEntity<List<FeedPostResponse>> getFeed(
            @RequestParam(value = "search", required = false) String search,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        String orgId = jwtUtil.extractOrgId(token);
        List<FeedPostResponse> feed = postService.getFeed(orgId, search, userId);
        return ResponseEntity.ok(feed);
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<Integer> toggleLike(
            @PathVariable("postId") Long postId,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        int updatedLikes = postService.toggleLike(postId, userId);
        return ResponseEntity.ok(updatedLikes);
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(
            @PathVariable("postId") Long postId,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        postService.deletePost(postId, orgId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{postId}/pin")
    public ResponseEntity<CommunityPost> togglePin(
            @PathVariable("postId") Long postId,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        CommunityPost post = postService.togglePin(postId, orgId);
        return ResponseEntity.ok(post);
    }
}
