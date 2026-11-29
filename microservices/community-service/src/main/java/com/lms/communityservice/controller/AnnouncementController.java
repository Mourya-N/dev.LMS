package com.lms.communityservice.controller;

import com.lms.communityservice.dto.AnnouncementRequest;
import com.lms.communityservice.model.Announcement;
import com.lms.communityservice.service.AnnouncementService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/announcements")
public class AnnouncementController {

    @Autowired
    private AnnouncementService announcementService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<Announcement> createAnnouncement(
            @RequestBody AnnouncementRequest request,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        Announcement announcement = announcementService.createAnnouncement(request, orgId);
        return ResponseEntity.ok(announcement);
    }

    @GetMapping
    public ResponseEntity<List<Announcement>> getAnnouncements(
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        String role = jwtUtil.extractRole(token);
        String userId = jwtUtil.extractUserId(token);
        List<Announcement> list = announcementService.getAnnouncements(orgId, role, userId);
        return ResponseEntity.ok(list);
    }

    @PutMapping("/{id}/pin")
    public ResponseEntity<Announcement> togglePin(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        Announcement announcement = announcementService.togglePin(id, orgId);
        return ResponseEntity.ok(announcement);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnouncement(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        announcementService.deleteAnnouncement(id, orgId);
        return ResponseEntity.noContent().build();
    }
}
