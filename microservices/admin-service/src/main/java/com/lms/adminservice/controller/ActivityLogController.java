package com.lms.adminservice.controller;

import com.lms.adminservice.model.ActivityLog;
import com.lms.adminservice.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/activity-logs")
@RequiredArgsConstructor
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    //  Recent logs for dashboard card (latest 10 only)
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping("/recent")
    public ResponseEntity<Page<ActivityLog>> getRecentLogs(Pageable pageable) {
        return ResponseEntity.ok(activityLogService.getRecentLogs(pageable));
    }

    //  Paginated: Get all logs
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping
    public ResponseEntity<Page<ActivityLog>> getAllLogs(@PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(activityLogService.getAllLogs(pageable));
    }

    //  Paginated: Get logs by date range
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping("/filter")
    public ResponseEntity<Page<ActivityLog>> getLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(activityLogService.getLogsByDateRange(from, to, pageable));
    }

    //  Paginated: Search logs by username
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @GetMapping("/search")
    public ResponseEntity<Page<ActivityLog>> searchLogsByUser(
            @RequestParam String username,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(activityLogService.searchLogsByUsername(username, pageable));
    }
}
