package com.lms.adminservice.service;

import com.lms.adminservice.client.CourseClient;
import com.lms.adminservice.client.EnrollmentClient;
import com.lms.adminservice.client.PaymentClient;
import com.lms.adminservice.dto.EnrollmentDto;
import com.lms.adminservice.dto.response.CourseResponseDTO;
import com.lms.adminservice.dto.response.OrgAdminDashboardStatsDTO;
import com.lms.adminservice.dto.response.PaymentDetailResponse;
import com.lms.adminservice.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrgAdminDashboardServiceImpl implements OrgAdminDashboardService {

    private final CourseClient courseClient;
    private final StudentRepository studentRepository;
    private final PaymentClient paymentClient;
    private final EnrollmentClient enrollmentClient;

    @Override
    public OrgAdminDashboardStatsDTO getDashboardStats(String organizationId) {
        log.info("Generating dashboard statistics for organization: {}", organizationId);

        // 1. Fetch all courses for organization and get published courses count
        List<CourseResponseDTO> courses = new ArrayList<>();
        try {
            courses = courseClient.getByOrg(organizationId);
        } catch (Exception e) {
            log.error("Failed to fetch courses from course-service for org: {} - {}", organizationId, e.getMessage());
        }

        long publishedCoursesCount = courses.stream()
                .filter(c -> Boolean.TRUE.equals(c.getIsPublished()))
                .count();

        // 2. Fetch registered accounts count (students) from database
        long registeredStudentsCount = studentRepository.countByOrganization_Id(organizationId);

        // 3. Fetch all payments and calculate total revenue (last 28 days) & revenue trend
        List<PaymentDetailResponse> payments = new ArrayList<>();
        try {
            payments = paymentClient.getAllPayments();
        } catch (Exception e) {
            log.error("Failed to fetch payments from payment-service - {}", e.getMessage());
        }

        LocalDate today = LocalDate.now();
        LocalDateTime boundaryDateTime = today.minusDays(27).atStartOfDay();

        // Filter payments: captured/PAID, belong to organization courses
        List<String> courseIds = courses.stream().map(CourseResponseDTO::getId).collect(Collectors.toList());
        List<PaymentDetailResponse> validPayments = payments.stream()
                .filter(p -> p.getCourseId() != null && courseIds.contains(p.getCourseId()))
                .filter(p -> "PAID".equalsIgnoreCase(p.getStatus()) || "captured".equalsIgnoreCase(p.getStatus()))
                .collect(Collectors.toList());

        double totalRevenue = validPayments.stream()
                .filter(p -> p.getCreatedAt() != null && !p.getCreatedAt().isBefore(boundaryDateTime))
                .mapToDouble(PaymentDetailResponse::getAmount)
                .sum();

        // Buckets for Trends (4 Weeks)
        LocalDate w1Start = today.minusDays(27);
        LocalDate w1End = today.minusDays(21);
        LocalDate w2Start = today.minusDays(20);
        LocalDate w2End = today.minusDays(14);
        LocalDate w3Start = today.minusDays(13);
        LocalDate w3End = today.minusDays(7);
        LocalDate w4Start = today.minusDays(6);
        LocalDate w4End = today;

        // Calculate Revenue Trend (by bucket)
        double w1Rev = 0, w2Rev = 0, w3Rev = 0, w4Rev = 0;
        for (PaymentDetailResponse p : validPayments) {
            if (p.getCreatedAt() == null) continue;
            LocalDate pDate = p.getCreatedAt().toLocalDate();
            if (!pDate.isBefore(w1Start) && !pDate.isAfter(w1End)) {
                w1Rev += p.getAmount();
            } else if (!pDate.isBefore(w2Start) && !pDate.isAfter(w2End)) {
                w2Rev += p.getAmount();
            } else if (!pDate.isBefore(w3Start) && !pDate.isAfter(w3End)) {
                w3Rev += p.getAmount();
            } else if (!pDate.isBefore(w4Start) && !pDate.isAfter(w4End)) {
                w4Rev += p.getAmount();
            }
        }

        List<OrgAdminDashboardStatsDTO.RevenueTrendPoint> revenueTrend = List.of(
                new OrgAdminDashboardStatsDTO.RevenueTrendPoint("Week 1", w1Rev),
                new OrgAdminDashboardStatsDTO.RevenueTrendPoint("Week 2", w2Rev),
                new OrgAdminDashboardStatsDTO.RevenueTrendPoint("Week 3", w3Rev),
                new OrgAdminDashboardStatsDTO.RevenueTrendPoint("Week 4", w4Rev)
        );

        // 4. Fetch all enrollments across organization courses to calculate enrollment trend
        List<EnrollmentDto> enrollments = new ArrayList<>();
        for (String courseId : courseIds) {
            try {
                List<EnrollmentDto> courseEnr = enrollmentClient.getCourseEnrollments(courseId);
                if (courseEnr != null) {
                    enrollments.addAll(courseEnr);
                }
            } catch (Exception e) {
                log.error("Failed to fetch enrollments for courseId: {} - {}", courseId, e.getMessage());
            }
        }

        // Calculate Enrollment Trend (by bucket)
        long w1Enr = 0, w2Enr = 0, w3Enr = 0, w4Enr = 0;
        for (EnrollmentDto e : enrollments) {
            LocalDate eDate = e.getDateEnrolled();
            if (eDate == null) continue;
            if (!eDate.isBefore(w1Start) && !eDate.isAfter(w1End)) {
                w1Enr++;
            } else if (!eDate.isBefore(w2Start) && !eDate.isAfter(w2End)) {
                w2Enr++;
            } else if (!eDate.isBefore(w3Start) && !eDate.isAfter(w3End)) {
                w3Enr++;
            } else if (!eDate.isBefore(w4Start) && !eDate.isAfter(w4End)) {
                w4Enr++;
            }
        }

        List<OrgAdminDashboardStatsDTO.EnrollmentTrendPoint> studentEnrollmentTrend = List.of(
                new OrgAdminDashboardStatsDTO.EnrollmentTrendPoint("Week 1", w1Enr),
                new OrgAdminDashboardStatsDTO.EnrollmentTrendPoint("Week 2", w2Enr),
                new OrgAdminDashboardStatsDTO.EnrollmentTrendPoint("Week 3", w3Enr),
                new OrgAdminDashboardStatsDTO.EnrollmentTrendPoint("Week 4", w4Enr)
        );

        return OrgAdminDashboardStatsDTO.builder()
                .publishedProductsCount(publishedCoursesCount)
                .registeredAccountsCount(registeredStudentsCount)
                .totalRevenue(totalRevenue)
                .studentEnrollmentTrend(studentEnrollmentTrend)
                .revenueTrend(revenueTrend)
                .build();
    }
}
