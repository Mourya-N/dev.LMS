package com.lms.adminservice.service;

import com.lms.adminservice.dto.LicenseUsageDTO;
import com.lms.adminservice.dto.OrganizationDTO;
import com.lms.adminservice.dto.OrganizationRegisterRequest;
import com.lms.adminservice.model.Organization;
import com.lms.adminservice.repository.AdminRepository;
import com.lms.adminservice.repository.OrganizationRepository;
import com.lms.adminservice.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrganizationServiceImpl implements OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final ActivityLogService activityLogService;

    @Transactional
    @Override
    public OrganizationDTO createOrganization(OrganizationRegisterRequest request) {
        if (organizationRepository.existsByName(request.getName()) ||
                organizationRepository.existsByDomain(request.getDomain())) {
            throw new IllegalArgumentException("Organization name or domain already exists");
        }

        Organization organization = Organization.builder()
                .id(UUID.randomUUID().toString())
                .name(request.getName())
                .domain(request.getDomain())
                .licenseType(request.getLicenseType())
                .maxAdmins(request.getMaxAdmins())
                .maxStudents(request.getMaxStudents())
                .isActive(true)
                .build();

        Organization savedOrg = organizationRepository.save(organization);
        activityLogService.log("Created organization: " + savedOrg.getName());
        return mapToDTO(organizationRepository.findById(savedOrg.getId()).orElseThrow());
    }

    @Override
    public List<OrganizationDTO> getAllOrganizations() {
        activityLogService.log("Viewed all organizations");
        return organizationRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public OrganizationDTO getOrganizationById(String id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));
        return mapToDTO(org);
    }

    @Override
    public OrganizationDTO suspendOrganization(String id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));
        org.setIsActive(false);
        activityLogService.log("Suspended organization: " + org.getName());
        return mapToDTO(organizationRepository.save(org));
    }

    @Override
    public OrganizationDTO activateOrganization(String id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));
        org.setIsActive(true);
        activityLogService.log("Activated organization: " + org.getName());
        return mapToDTO(organizationRepository.save(org));
    }

    @Override
    @Transactional
    public void deleteOrganizationAndAdmins(String id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found"));

        adminRepository.deleteByOrganizationId(id);
        organizationRepository.delete(org);
        activityLogService.log("Deleted organization and all linked admins: " + org.getName());
    }

    public LicenseUsageDTO getLicenseUsage(String organizationId) {
        Optional<Organization> organizationOpt = organizationRepository.findById(organizationId);

        if (organizationOpt.isEmpty()) {
            throw new IllegalArgumentException("Organization not found");
        }

        Organization organization = organizationOpt.get();

        long usedAdmins = adminRepository.countByOrganizationIdAndIsApprovedTrue(organizationId);
        activityLogService.log("Viewed license usage for organization: " + organization.getName());

        return LicenseUsageDTO.builder()
                .organizationId(organization.getId())
                .organizationName(organization.getName())
                .maxAdmins(organization.getMaxAdmins())
                .maxStudents(organization.getMaxStudents())
                .usedAdmins(usedAdmins)
                .usedStudents(0L)
                .build();
    }

    // ─────────────────── Logo Management ───────────────────

    @Override
    @Transactional
    public OrganizationDTO updateLogoByUrl(String orgId, String logoUrl) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found: " + orgId));
        org.setLogoUrl(logoUrl);
        Organization saved = organizationRepository.save(org);
        activityLogService.log("Updated logo URL for organization: " + org.getName());
        log.info("Logo URL updated for org {}: {}", orgId, logoUrl);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public OrganizationDTO uploadLogoFile(String orgId, MultipartFile file) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found: " + orgId));

        try {
            String mimeType = file.getContentType() != null ? file.getContentType() : "image/png";
            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String dataUri = "data:" + mimeType + ";base64," + base64;
            org.setLogoUrl(dataUri);
            Organization saved = organizationRepository.save(org);
            activityLogService.log("Uploaded logo file for organization: " + org.getName());
            log.info("Logo file uploaded for org {} (size: {} bytes)", orgId, file.getSize());
            return mapToDTO(saved);
        } catch (Exception e) {
            log.error("Error uploading logo for org {}: {}", orgId, e.getMessage());
            throw new RuntimeException("Failed to process logo file: " + e.getMessage());
        }
    }

    @Override
    public String getLogoUrl(String orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found: " + orgId));
        return org.getLogoUrl();
    }

    // ──────────────────────────────────────────────────────

    private OrganizationDTO mapToDTO(Organization org) {
        return OrganizationDTO.builder()
                .id(org.getId())
                .name(org.getName())
                .domain(org.getDomain())
                .licenseType(org.getLicenseType().name())
                .maxAdmins(org.getMaxAdmins())
                .maxStudents(org.getMaxStudents())
                .isActive(org.getIsActive())
                .logoUrl(org.getLogoUrl())
                .createdAt(org.getCreatedAt())
                .build();
    }

    public long getTotalOrganizationCount() {
        return organizationRepository.count();
    }

}
