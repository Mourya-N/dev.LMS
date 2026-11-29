package com.lms.adminservice.service;

import com.lms.adminservice.dto.response.OrgAdminDashboardStatsDTO;

public interface OrgAdminDashboardService {
    OrgAdminDashboardStatsDTO getDashboardStats(String organizationId);
}
