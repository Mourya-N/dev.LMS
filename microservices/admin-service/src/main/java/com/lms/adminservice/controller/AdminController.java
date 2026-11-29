package com.lms.adminservice.controller;

import com.lms.adminservice.dto.AdminDTO;
import com.lms.adminservice.dto.AdminRegisterBulkResponseDTO;
import com.lms.adminservice.dto.AdminRegisterRequest;
import com.lms.adminservice.dto.AdminResponseDTO;
import com.lms.adminservice.dto.AdminUpdateRequest;
import com.lms.adminservice.model.ActivityLog;
import com.lms.adminservice.model.Admin;
import com.lms.adminservice.repository.ActivityLogRepository;
import com.lms.adminservice.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admins")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogRepository activityLogRepository;

    @GetMapping("/test")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("Admin Service is reachable via Gateway!");
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<AdminDTO>> getPendingAdmins() {
        return ResponseEntity.ok(adminService.getPendingAdmins());
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AdminDTO> approveAdmin(@PathVariable String id) {
        return ResponseEntity.ok(adminService.approveAdmin(id));
    }


    @PostMapping("/register")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AdminResponseDTO> registerOrgAdmin(@Valid @RequestBody AdminRegisterRequest request) {
        return ResponseEntity.ok(adminService.registerOrgAdmin(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AdminResponseDTO> updateOrgAdmin(@PathVariable String id,
                                                           @Valid @RequestBody AdminUpdateRequest request) {
        return ResponseEntity.ok(adminService.updateOrgAdmin(id, request));
    }

    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @PostMapping("/register/bulk")
    public ResponseEntity<List<AdminRegisterBulkResponseDTO>> registerMultipleAdmins(
            @RequestBody List<@Valid AdminRegisterRequest> requests) {

        List<AdminRegisterBulkResponseDTO> responses = new ArrayList<>();

        for (AdminRegisterRequest request : requests) {
            try {
                adminService.registerOrgAdmin(request);
                responses.add(AdminRegisterBulkResponseDTO.success(request.getEmail()));
            } catch (Exception e) {
                String reason = e.getMessage() != null ? e.getMessage() : "Unknown error";
                responses.add(AdminRegisterBulkResponseDTO.failure(request.getEmail(), reason));
            }
        }

        return ResponseEntity.ok(responses);
    }

    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @PatchMapping("/{id}/reject")
    public ResponseEntity<String> rejectAdmin(@PathVariable String id) {
        adminService.setAdminApproval(id, false);
        return ResponseEntity.ok("Admin with ID " + id + " rejected.");
    }

    /**
     * Deactivates all admins if the organization exists.
     * If the organization does not exist, permanently deletes all related admins.
     *
     * @param id organization ID
     */
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteAdmin(@PathVariable String id) {
        adminService.deleteAdmin(id);
        return ResponseEntity.ok("Admin with ID " + id + " deleted.");
    }

    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping
    public ResponseEntity<List<AdminResponseDTO>> getAllAdmins() {
        return ResponseEntity.ok(adminService.getAllAdmins());
    }

    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping("/rejected")
    public ResponseEntity<List<AdminResponseDTO>> getRejectedAdmins() {
        return ResponseEntity.ok(adminService.getRejectedAdmins());
    }

    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping("/search")
    public ResponseEntity<List<AdminResponseDTO>> searchAdmins(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) Boolean isApproved
    ) {
        return ResponseEntity.ok(adminService.searchAdmins(name, email, isApproved));
    }

    @GetMapping("/pending/count")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Long>> getPendingOrgAdminCount() {
        long count = adminService.getPendingOrgAdminCount();
        Map<String, Long> response = new HashMap<>();
        response.put("pendingOrgAdminRequests", count);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/internal/admins/authenticate")
    public ResponseEntity<AdminDTO> authenticateAdmin(
            @RequestParam String email,
            @RequestParam String password) {

        Admin admin = adminService.findByEmail(email);

        if (admin == null || !passwordEncoder.matches(password, admin.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!admin.isApproved()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }

        AdminDTO dto = AdminDTO.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .organizationId(admin.getOrganization().getId())
                .organizationName(admin.getOrganization().getName())
                .role(admin.getRole().name())
                .approved(admin.isApproved())
                .build();
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/internal/{id}")
    public ResponseEntity<AdminDTO> getAdminByIdInternal(@PathVariable("id") String id) {
        Admin admin = adminService.findById(id);
        if (admin == null) {
            return ResponseEntity.notFound().build();
        }
        AdminDTO dto = AdminDTO.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .organizationId(admin.getOrganization().getId())
                .organizationName(admin.getOrganization().getName())
                .role(admin.getRole().name())
                .approved(admin.isApproved())
                .build();
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/internal/by-email/{email}")
    public ResponseEntity<AdminDTO> getAdminByEmailInternal(@PathVariable("email") String email) {
        Admin admin = adminService.findByEmail(email);
        if (admin == null) {
            return ResponseEntity.notFound().build();
        }
        AdminDTO dto = AdminDTO.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .organizationId(admin.getOrganization().getId())
                .organizationName(admin.getOrganization().getName())
                .role(admin.getRole().name())
                .approved(admin.isApproved())
                .build();
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/request-reset-password")
    public ResponseEntity<Map<String, String>> requestResetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        adminService.requestResetPassword(email);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password reset link sent to your email.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password-email")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        adminService.resetPassword(token, newPassword);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password has been reset successfully.");
        return ResponseEntity.ok(response);
    }
}
