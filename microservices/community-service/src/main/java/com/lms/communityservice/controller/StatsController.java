package com.lms.communityservice.controller;

import com.lms.communityservice.dto.StatsResponse;
import com.lms.communityservice.service.CommunityPostService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/community/stats")
public class StatsController {

    @Autowired
    private CommunityPostService postService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    public ResponseEntity<StatsResponse> getStats(
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        StatsResponse stats = postService.getStats(orgId);
        return ResponseEntity.ok(stats);
    }
}
