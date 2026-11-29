package com.lms.reportingservice.controller;

import com.lms.reportingservice.dto.AssignmentReportItemDTO;
import com.lms.reportingservice.dto.AssignmentReportResultDTO;
import com.lms.reportingservice.service.AssignmentReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports/assignments")
@RequiredArgsConstructor
public class AssignmentReportController {

    private final AssignmentReportService reportService;

    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentReportItemDTO>> getAssignmentReportList(
            @RequestParam String orgId,
            @RequestParam(required = false) String courseId) {
        return ResponseEntity.ok(reportService.getAssignmentReportList(orgId, courseId));
    }

    @GetMapping("/{id}/results")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<AssignmentReportResultDTO>> getAssignmentReportResults(
            @PathVariable String id,
            @RequestParam String type) {
        return ResponseEntity.ok(reportService.getAssignmentReportResults(id, type));
    }
}
