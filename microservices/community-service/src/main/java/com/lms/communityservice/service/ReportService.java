package com.lms.communityservice.service;

import com.lms.communityservice.client.UserClient;
import com.lms.communityservice.client.AdminClient;
import com.lms.communityservice.dto.ReportRequest;
import com.lms.communityservice.dto.ReportResponse;
import com.lms.communityservice.dto.UserResponse;
import com.lms.communityservice.dto.AdminDTO;
import com.lms.communityservice.model.CommunityPost;
import com.lms.communityservice.model.Report;
import com.lms.communityservice.repository.CommunityPostRepository;
import com.lms.communityservice.repository.ReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private CommunityPostRepository postRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private AdminClient adminClient;

    private String formatTimeAgo(LocalDateTime dt) {
        if (dt == null) return "Just now";
        Duration d = Duration.between(dt, LocalDateTime.now());
        if (d.toMinutes() < 1) return "Just now";
        if (d.toHours() < 1) return d.toMinutes() + " min ago";
        if (d.toDays() < 1) return d.toHours() + " hrs ago";
        return d.toDays() + " days ago";
    }

    private void resolveUserMetadata(String id, java.util.function.Consumer<String> nameSetter, java.util.function.Consumer<String> avatarSetter, java.util.function.Consumer<String> roleSetter) {
        if (id == null) return;
        
        boolean isNumeric = id.chars().allMatch(Character::isDigit);
        if (isNumeric) {
            try {
                UserResponse user = userClient.getUserById(Long.parseLong(id));
                if (user != null) {
                    if (nameSetter != null) nameSetter.accept(user.getName());
                    if (avatarSetter != null) avatarSetter.accept(user.getProfilePictureUrl() != null ? user.getProfilePictureUrl() : "");
                    if (roleSetter != null) roleSetter.accept("Student");
                }
            } catch (Exception e) {
                if (nameSetter != null) nameSetter.accept("Student " + id);
                if (roleSetter != null) roleSetter.accept("Student");
            }
        } else {
            try {
                AdminDTO admin = adminClient.getAdminByIdInternal(id);
                if (admin != null) {
                    if (nameSetter != null) nameSetter.accept(admin.getName());
                    if (avatarSetter != null) avatarSetter.accept("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop");
                    if (roleSetter != null) roleSetter.accept("Admin");
                }
            } catch (Exception e) {
                if (nameSetter != null) nameSetter.accept("Admin " + id);
                if (roleSetter != null) roleSetter.accept("Admin");
            }
        }
    }

    @Transactional
    public Report createReport(ReportRequest request, String reportedById, String organizationId) {
        CommunityPost post = postRepository.findById(request.getPostId())
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        Report report = new Report();
        report.setPostId(request.getPostId());
        report.setReason(request.getReason());
        report.setReportedById(reportedById);
        report.setStatus("Pending");
        report.setOrganizationId(organizationId);

        report.setReportedByName("User " + reportedById);
        resolveUserMetadata(
                reportedById,
                report::setReportedByName,
                url -> {},
                role -> {}
        );

        return reportRepository.save(report);
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> getReports(String organizationId) {
        List<Report> reports = reportRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);

        return reports.stream().map(r -> {
            ReportResponse resp = new ReportResponse();
            resp.setId(r.getId());
            resp.setTitle(r.getReason());
            resp.setStatus(r.getStatus());
            resp.setTimeAgo(formatTimeAgo(r.getCreatedAt()));
            resp.setPostId(r.getPostId());
            resp.setReporterName(r.getReportedByName() != null ? r.getReportedByName() : "Anonymous");
            resp.setActionRequired("Pending".equalsIgnoreCase(r.getStatus()));
            resp.setReportsCount(1);

            // Resolve reporter avatar
            resolveUserMetadata(
                    r.getReportedById(),
                    resp::setReporterName, // update in case name changed
                    resp::setReporterAvatar,
                    role -> {}
            );

            // Resolve post content and author details
            CommunityPost post = postRepository.findById(r.getPostId()).orElse(null);
            if (post != null) {
                resp.setContent(post.getContent());
                resp.setCategory(post.getDepartment() != null ? post.getDepartment() : "General");
                resp.setAuthorName(post.getCreatedByName() != null ? post.getCreatedByName() : "Unknown");
                resp.setAuthorInitial(post.getCreatedByInitials() != null ? post.getCreatedByInitials() : "U");
                resp.setSeverity(r.getReason().toLowerCase().contains("spam") || r.getReason().toLowerCase().contains("offensive") ? "High Severity" : "Medium Severity");
            } else {
                resp.setContent("[Deleted Content]");
                resp.setCategory("General");
                resp.setAuthorName("Unknown");
                resp.setAuthorInitial("U");
                resp.setSeverity("Low Severity");
            }

            return resp;
        }).collect(Collectors.toList());
    }

    @Transactional
    public void resolveReport(Long id, String action, String organizationId) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Report not found"));

        if (!report.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot manage reports for another organization");
        }

        if ("dismiss".equalsIgnoreCase(action)) {
            report.setStatus("Dismissed");
            reportRepository.save(report);
        } else if ("remove".equalsIgnoreCase(action) || "delete".equalsIgnoreCase(action)) {
            report.setStatus("Resolved");
            reportRepository.save(report);
            // Delete post
            postRepository.findById(report.getPostId()).ifPresent(postRepository::delete);
        } else {
            report.setStatus("Resolved");
            reportRepository.save(report);
        }
    }
}
