package com.lms.adminservice.service;

import com.lms.adminservice.dto.AdminDTO;
import com.lms.adminservice.dto.AdminRegisterRequest;
import com.lms.adminservice.dto.AdminResponseDTO;
import com.lms.adminservice.dto.AdminUpdateRequest;
import com.lms.adminservice.exception.EmailAlreadyExistsException;
import com.lms.adminservice.exception.PhoneNumberAlreadyExistsException;
import com.lms.adminservice.exception.ResourceNotFoundException;
import com.lms.adminservice.model.Admin;
import com.lms.adminservice.model.Organization;
import com.lms.adminservice.repository.AdminRepository;
import com.lms.adminservice.repository.OrganizationRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.kafka.core.KafkaTemplate;
import com.lms.adminservice.dto.NotificationEvent;
import com.lms.adminservice.client.NotificationClient;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final AdminRepository adminRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogService activityLogService;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final NotificationClient notificationClient;

    public List<AdminDTO> getPendingAdmins() {
        return adminRepository.findByIsApprovedFalse().stream()
                .map(admin -> AdminDTO.builder()
                        .id(admin.getId())
                        .name(admin.getName())
                        .email(admin.getEmail())
                        .phoneNumber(admin.getPhoneNumber())
                        .role(admin.getRole().name())
                        .approved(admin.isApproved())
                        .organizationId(admin.getOrganization().getId())
                        .organizationName(admin.getOrganization().getName())
                        .build())
                .toList();
    }

    public AdminDTO approveAdmin(String id) {
        Admin admin = adminRepository.findById(id).orElseThrow();
        admin.setApproved(true);
        Admin saved = adminRepository.save(admin);
        activityLogService.log("Approved admin: " + admin.getEmail());
        return AdminDTO.builder()
                .id(saved.getId())
                .name(saved.getName())
                .email(saved.getEmail())
                .phoneNumber(saved.getPhoneNumber())
                .role(saved.getRole().name())
                .approved(saved.isApproved())
                .organizationId(saved.getOrganization().getId())
                .organizationName(saved.getOrganization().getName())
                .build();
    }

    @Transactional
    public AdminResponseDTO registerOrgAdmin(AdminRegisterRequest request) {

        if (adminRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new EmailAlreadyExistsException("Admin already exists with this email");
        }
        if (adminRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new PhoneNumberAlreadyExistsException("Phone number already registered");
        }

        Organization organization = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));

        Admin admin = Admin.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .organization(organization)
                .organizationName(organization.getName())
                .isApproved(false)
                .build();

        Admin savedAdmin = adminRepository.save(admin);

        activityLogService.log("Registered org admin: " + admin.getEmail());

        try {
            java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
            reqMap.put("email", savedAdmin.getEmail());
            reqMap.put("name", savedAdmin.getName());
            reqMap.put("userType", "ADMIN");
            reqMap.put("notificationType", "ADMIN_LOGIN_INVITE");
            reqMap.put("channelType", "EMAIL");
            reqMap.put("orgName", organization.getName());
            reqMap.put("password", request.getPassword());
            reqMap.put("login_url", "http://localhost:5173/login"); // Or dynamic URL if configured
            
            System.out.println("Sending admin registration invite email via REST to notification-service: " + savedAdmin.getEmail());
            notificationClient.routeNotification(reqMap, organization.getId());
        } catch (Exception e) {
            // Log warning but don't fail transaction for notification failures
            System.err.println("Failed to send REST notification: " + e.getMessage());
        }

        //  Return DTO
        return AdminResponseDTO.builder()
                .id(savedAdmin.getId())
                .name(savedAdmin.getName())
                .email(savedAdmin.getEmail())
                .phoneNumber(savedAdmin.getPhoneNumber())
                .role(savedAdmin.getRole().name())
                .organizationId(organization.getId())
                .organizationName(organization.getName())
                .isApproved(savedAdmin.isApproved())
                .build();
    }

    @Transactional
    public AdminResponseDTO updateOrgAdmin(String id, AdminUpdateRequest request) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (admin.getRole() != Admin.Role.ORG_ADMIN) {
            throw new ResourceNotFoundException("ORG_ADMIN not found");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedPhone = request.getPhoneNumber().trim();

        if (adminRepository.existsByEmailAndIdNot(normalizedEmail, id)) {
            throw new EmailAlreadyExistsException("Admin already exists with this email");
        }

        if (adminRepository.existsByPhoneNumberAndIdNot(normalizedPhone, id)) {
            throw new PhoneNumberAlreadyExistsException("Phone number already registered");
        }

        Organization organization = organizationRepository.findById(request.getOrganizationId())
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));

        admin.setName(request.getName().trim());
        admin.setEmail(normalizedEmail);
        admin.setPhoneNumber(normalizedPhone);
        admin.setOrganization(organization);
        admin.setOrganizationName(organization.getName());

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            admin.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        }

        Admin savedAdmin = adminRepository.save(admin);
        activityLogService.log("Updated org admin: " + savedAdmin.getEmail());

        return AdminResponseDTO.builder()
                .id(savedAdmin.getId())
                .name(savedAdmin.getName())
                .email(savedAdmin.getEmail())
                .phoneNumber(savedAdmin.getPhoneNumber())
                .role(savedAdmin.getRole().name())
                .organizationId(savedAdmin.getOrganization().getId())
                .organizationName(savedAdmin.getOrganizationName())
                .isApproved(savedAdmin.isApproved())
                .build();
    }


    public Admin findByEmail(String email) {
        return adminRepository.findByEmail(email).orElse(null);
    }

    public Admin findById(String id) {
        return adminRepository.findById(id).orElse(null);
    }

    public void setAdminApproval(String id, boolean isApproved) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        admin.setApproved(isApproved);
        adminRepository.save(admin);
        activityLogService.log("Set approval to " + isApproved + " for admin: " + admin.getEmail());
    }

    /**
     * Deactivates all admins if the organization exists.
     * If the organization does not exist, permanently deletes all related admins.
     *
     * @param id organization ID
     */
    public void deleteAdmin(String id) {
        Optional<Organization> optionalOrg = organizationRepository.findById(id);

        List<Admin> admins = adminRepository.findByOrganizationId(id);

        if (optionalOrg.isPresent()) {
            // Org exists → Deactivate all related admins
            for (Admin admin : admins) {
                admin.setApproved(false);
                activityLogService.log("Deactivated org admin: " + admin.getEmail());
            }
            adminRepository.saveAll(admins);
        } else {
            activityLogService.log("Deleted all org admins");
            // Org not found → Delete all related admins
            adminRepository.deleteAll(admins);
        }
    }

    public List<AdminResponseDTO> getAllAdmins() {
        activityLogService.log("Viewed all admin list");
        return adminRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AdminResponseDTO> getRejectedAdmins() {
        activityLogService.log("Viewed rejected admins list");
        return adminRepository.findByIsApprovedFalse().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AdminResponseDTO> searchAdmins(String name, String email, Boolean isApproved) {
        activityLogService.log("Searched admins (name: " + name + ", email: " + email + ", approved: " + isApproved + ")");
        return adminRepository.search(name, email, isApproved).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public long getPendingOrgAdminCount() {
        return adminRepository.countByIsApprovedFalse();
    }

    private AdminResponseDTO mapToDTO(Admin admin) {
        return AdminResponseDTO.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .role(admin.getRole().name())
                .organizationId(admin.getOrganization().getId())
                .organizationName(admin.getOrganization().getName())
                .isApproved(admin.isApproved())
                .build();
    }

    @Transactional
    public void requestResetPassword(String email) {
        Admin admin = adminRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + email));
        
        String token = java.util.UUID.randomUUID().toString();
        admin.setResetToken(token);
        admin.setResetTokenExpiry(java.time.LocalDateTime.now().plusMinutes(15));
        adminRepository.save(admin);
        
        String resetLink = "http://localhost:5173/reset-password?token=" + token + "&email=" + admin.getEmail() + "&role=ADMIN";
        
        try {
            java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
            reqMap.put("email", admin.getEmail());
            reqMap.put("name", admin.getName());
            reqMap.put("userType", "ADMIN");
            reqMap.put("notificationType", "PASSWORD_RESET");
            reqMap.put("channelType", "EMAIL");
            reqMap.put("login_url", resetLink);
            
            System.out.println("Sending password reset email via REST to notification-service: " + admin.getEmail());
            notificationClient.routeNotification(reqMap, admin.getOrganization() != null ? admin.getOrganization().getId() : "LMS");
        } catch (Exception e) {
            System.err.println("Failed to send REST password reset notification: " + e.getMessage());
        }
        activityLogService.log("Requested password reset link for admin: " + admin.getEmail());
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        Admin admin = adminRepository.findByResetToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired reset token"));
        
        if (admin.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Reset token has expired");
        }
        
        admin.setPassword(passwordEncoder.encode(newPassword));
        admin.setResetToken(null);
        admin.setResetTokenExpiry(null);
        adminRepository.save(admin);
        activityLogService.log("Successfully reset password for admin: " + admin.getEmail());
    }

}
