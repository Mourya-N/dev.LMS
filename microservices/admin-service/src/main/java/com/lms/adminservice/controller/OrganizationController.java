package com.lms.adminservice.controller;

import com.lms.adminservice.dto.LicenseUsageDTO;
import com.lms.adminservice.dto.LogoUrlRequest;
import com.lms.adminservice.dto.OrganizationDTO;
import com.lms.adminservice.dto.OrganizationRegisterRequest;
import com.lms.adminservice.service.OrganizationService;
import com.lms.adminservice.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
@Slf4j
public class OrganizationController {

    private final OrganizationService organizationService;
    private final JwtUtil jwtUtil;

    @GetMapping("/test-secure")
    public String testSecure(Authentication authentication) {
        authentication.getAuthorities().forEach(a -> System.out.println("✔ Role: " + a.getAuthority()));
        return "You're in!";
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<OrganizationDTO> createOrganization(
            @Valid @RequestBody OrganizationRegisterRequest request) {
        return ResponseEntity.ok(organizationService.createOrganization(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<OrganizationDTO>> getAllOrganizations() {
        return ResponseEntity.ok(organizationService.getAllOrganizations());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<OrganizationDTO> getOrgById(@PathVariable String id) {
        return ResponseEntity.ok(organizationService.getOrganizationById(id));
    }

    @PutMapping("/{id}/suspend")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<OrganizationDTO> suspendOrganization(@PathVariable String id) {
        return ResponseEntity.ok(organizationService.suspendOrganization(id));
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<OrganizationDTO> activateOrganization(@PathVariable String id) {
        return ResponseEntity.ok(organizationService.activateOrganization(id));
    }

    @DeleteMapping("/{id}/force-delete")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> forceDeleteOrganization(@PathVariable String id) {
        organizationService.deleteOrganizationAndAdmins(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Organization and its linked admins deleted successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/usage")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<LicenseUsageDTO> getOrganizationUsage(@PathVariable String id) {
        return ResponseEntity.ok(organizationService.getLicenseUsage(id));
    }

    @GetMapping("/count")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Long>> getOrganizationCount() {
        long count = organizationService.getTotalOrganizationCount();
        Map<String, Long> response = new HashMap<>();
        response.put("totalOrganizations", count);
        return ResponseEntity.ok(response);
    }

    // ─────────────────── Logo Management ───────────────────

    /**
     * Set logo by URL. Callable by ORG_ADMIN (their own org) or SUPER_ADMIN.
     */
    @PutMapping("/{id}/logo/url")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<OrganizationDTO> updateLogoByUrl(
            @PathVariable String id,
            @RequestBody LogoUrlRequest request,
            HttpServletRequest httpRequest) {
        assertOrgAccess(id, httpRequest);
        return ResponseEntity.ok(organizationService.updateLogoByUrl(id, request.getLogoUrl()));
    }

    /**
     * Upload logo file (multipart). Callable by ORG_ADMIN (their own org) or SUPER_ADMIN.
     */
    @PutMapping(value = "/{id}/logo/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<OrganizationDTO> uploadLogoFile(
            @PathVariable String id,
            @RequestParam("file") MultipartFile file,
            HttpServletRequest httpRequest) {
        assertOrgAccess(id, httpRequest);
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(organizationService.uploadLogoFile(id, file));
    }

    /**
     * Get logo URL — PUBLIC (no auth). Used by students during exams.
     */
    @GetMapping("/{id}/logo")
    public ResponseEntity<Map<String, String>> getLogoUrl(@PathVariable String id) {
        OrganizationDTO org = organizationService.getOrganizationById(id);
        Map<String, String> response = new HashMap<>();
        response.put("logoUrl", org.getLogoUrl() != null ? org.getLogoUrl() : "");
        response.put("name", org.getName() != null ? org.getName() : "");
        return ResponseEntity.ok(response);
    }

    // ─────────────────── Helpers ───────────────────────────

    /**
     * ORG_ADMIN may only modify their own org. SUPER_ADMIN may modify any.
     */
    private void assertOrgAccess(String orgId, HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return;
        String token = authHeader.substring(7);
        String role = jwtUtil.extractUserRole(token);
        if ("ORG_ADMIN".equalsIgnoreCase(role)) {
            String tokenOrgId = jwtUtil.extractOrganizationId(token);
            if (!orgId.equals(tokenOrgId)) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "You can only manage your own organization's logo");
            }
        }
    }
}
