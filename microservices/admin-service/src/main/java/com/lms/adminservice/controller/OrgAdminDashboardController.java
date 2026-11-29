package com.lms.adminservice.controller;

import com.lms.adminservice.dto.response.OrgAdminDashboardStatsDTO;
import com.lms.adminservice.exception.ResourceNotFoundException;
import com.lms.adminservice.service.OrgAdminDashboardService;
import com.lms.adminservice.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orgs")
@RequiredArgsConstructor
@Slf4j
public class OrgAdminDashboardController {

    private final OrgAdminDashboardService dashboardService;
    private final JwtUtil jwtUtil;

    @GetMapping("/dashboard/stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<OrgAdminDashboardStatsDTO> getDashboardStats(HttpServletRequest request) {
        String organizationId = extractOrganizationIdFromRequest(request);
        log.info("Requesting dashboard stats for organization: {}", organizationId);
        OrgAdminDashboardStatsDTO stats = dashboardService.getDashboardStats(organizationId);
        return ResponseEntity.ok(stats);
    }

    private String extractOrganizationIdFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken == null || !bearerToken.startsWith("Bearer ")) {
            throw new ResourceNotFoundException("JWT token is not valid for extracting the organization ID");
        }
        return jwtUtil.extractOrganizationId(bearerToken.substring(7));
    }
}
