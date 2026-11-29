package com.lms.adminservice.service;

import com.lms.adminservice.dto.LicenseUsageDTO;
import com.lms.adminservice.dto.OrganizationDTO;
import com.lms.adminservice.dto.OrganizationRegisterRequest;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface OrganizationService {
    OrganizationDTO createOrganization(OrganizationRegisterRequest request);
    List<OrganizationDTO> getAllOrganizations();
    OrganizationDTO getOrganizationById(String id);
    OrganizationDTO suspendOrganization(String id);
    OrganizationDTO activateOrganization(String id);
    void deleteOrganizationAndAdmins(String id);
    LicenseUsageDTO getLicenseUsage(String id);
    long getTotalOrganizationCount();

    // Logo management
    OrganizationDTO updateLogoByUrl(String orgId, String logoUrl);
    OrganizationDTO uploadLogoFile(String orgId, MultipartFile file);
    String getLogoUrl(String orgId);
}
