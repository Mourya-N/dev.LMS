package com.lms.adminservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrgAdminDashboardStatsDTO {
    private long publishedProductsCount;
    private long registeredAccountsCount;
    private double totalRevenue;
    private List<EnrollmentTrendPoint> studentEnrollmentTrend;
    private List<RevenueTrendPoint> revenueTrend;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EnrollmentTrendPoint {
        private String name;
        private long students;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RevenueTrendPoint {
        private String name;
        private double revenue;
    }
}
