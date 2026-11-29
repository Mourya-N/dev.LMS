package com.lms.adminservice.service;

import com.lms.adminservice.model.ActivityLog;
import com.lms.adminservice.repository.ActivityLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;


import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final HttpServletRequest httpServletRequest;

    public void log(String actionDescription) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        String username = authentication.getName();
        String role = authentication.getAuthorities().stream().findFirst().map(Object::toString).orElse("UNKNOWN");
        String ipAddress = httpServletRequest.getRemoteAddr();
        String userAgent = httpServletRequest.getHeader("User-Agent");

        ActivityLog log = ActivityLog.builder()
                .username(username)
                .role(role)
                .action(actionDescription)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .timestamp(LocalDateTime.now())
                .build();

        activityLogRepository.save(log);
    }

    public Page<ActivityLog> getRecentLogs(Pageable pageable) {
        return activityLogRepository.findTop10ByOrderByTimestampDesc(pageable);
    }

    public Page<ActivityLog> getAllLogs(Pageable pageable) {
        return activityLogRepository.findAll(pageable);
    }

    public Page<ActivityLog> getLogsByDateRange(LocalDateTime from, LocalDateTime to, Pageable pageable) {
        return activityLogRepository.findByTimestampBetween(from, to, pageable);
    }

    public Page<ActivityLog> searchLogsByUsername(String username, Pageable pageable) {
        return activityLogRepository.findByUsernameContainingIgnoreCase(username, pageable);
    }
}
