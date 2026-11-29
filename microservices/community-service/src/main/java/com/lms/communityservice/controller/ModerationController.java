package com.lms.communityservice.controller;

import com.lms.communityservice.client.UserClient;
import com.lms.communityservice.client.AdminClient;
import com.lms.communityservice.dto.ReportRequest;
import com.lms.communityservice.dto.ReportResponse;
import com.lms.communityservice.dto.UserResponse;
import com.lms.communityservice.dto.AdminDTO;
import com.lms.communityservice.model.Report;
import com.lms.communityservice.service.ReportService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/moderation/reports")
public class ModerationController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private UserClient userClient;

    @Autowired
    private AdminClient adminClient;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<Report> createReport(
            @RequestBody ReportRequest request,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        String orgId = jwtUtil.extractOrgId(token);
        
        String reporterName = "User " + userId;
        boolean isNumeric = userId.chars().allMatch(Character::isDigit);
        if (isNumeric) {
            try {
                UserResponse user = userClient.getUserById(Long.parseLong(userId));
                if (user != null) {
                    reporterName = user.getName();
                }
            } catch (Exception e) {
                // Ignore
            }
        } else {
            try {
                AdminDTO admin = adminClient.getAdminByIdInternal(userId);
                if (admin != null) {
                    reporterName = admin.getName();
                }
            } catch (Exception e) {
                // Ignore
            }
        }

        Report report = reportService.createReport(request, userId, orgId);
        return ResponseEntity.ok(report);
    }

    @GetMapping
    public ResponseEntity<List<ReportResponse>> getReports(
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        List<ReportResponse> list = reportService.getReports(orgId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{id}/resolve")
    public ResponseEntity<Void> resolveReport(
            @PathVariable("id") Long id,
            @RequestParam("action") String action,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        reportService.resolveReport(id, action, orgId);
        return ResponseEntity.ok().build();
    }
}
