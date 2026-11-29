package com.lms.reportingservice.controller;

import com.lms.reportingservice.dto.StudentActivityReportDTO;
import com.lms.reportingservice.service.StudentReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports/students")
@RequiredArgsConstructor
public class StudentReportController {

    private final StudentReportService studentReportService;

    @GetMapping("/{studentId}/activity")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<StudentActivityReportDTO> getStudentActivityReport(@PathVariable Long studentId) {
        StudentActivityReportDTO report = studentReportService.getStudentActivityReport(studentId);
        if (report == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(report);
    }
}
