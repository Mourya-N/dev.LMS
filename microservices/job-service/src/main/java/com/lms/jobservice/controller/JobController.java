package com.lms.jobservice.controller;

import com.lms.jobservice.dto.JobApplicantDto;
import com.lms.jobservice.dto.JobDto;
import com.lms.jobservice.service.JobService;
import com.lms.jobservice.service.PdfExtractionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;
    private final PdfExtractionService pdfExtractionService;

    @GetMapping
    public ResponseEntity<List<JobDto>> getAllJobs() {
        return ResponseEntity.ok(jobService.getAllJobs());
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalJobs() {
        return ResponseEntity.ok(jobService.getTotalJobs());
    }

    @GetMapping("/company/{companyName}")
    public ResponseEntity<List<JobDto>> getJobsByCompany(@PathVariable String companyName) {
        return ResponseEntity.ok(jobService.getJobsByCompany(companyName));
    }

    @GetMapping("/{id}/applicants/count")
    public ResponseEntity<Long> getTotalApplicants(@PathVariable String id) {
        return ResponseEntity.ok(jobService.getTotalApplicants(id));
    }

    @GetMapping("/{id}/placed")
    public ResponseEntity<List<JobApplicantDto>> getPlacedStudents(@PathVariable String id) {
        return ResponseEntity.ok(jobService.getPlacedStudents(id));
    }

    @GetMapping("/companies/count")
    public ResponseEntity<Long> getUniqueCompanyCount() {
        return ResponseEntity.ok(jobService.getUniqueCompanyCount());
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobDto> getJobById(@PathVariable String id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    @GetMapping("/admin/{adminId}")
    public ResponseEntity<List<JobDto>> getJobsByAdmin(@PathVariable String adminId) {
        return ResponseEntity.ok(jobService.getJobsByAdmin(adminId));
    }

    @PostMapping("/admin/{adminId}")
    public ResponseEntity<JobDto> createJob(
            @RequestBody JobDto jobDto,
            @PathVariable String adminId,
            @RequestHeader(value = "X-Institute-Code", required = false, defaultValue = "default") String instituteCode) {
        return ResponseEntity.ok(jobService.createJob(jobDto, adminId, instituteCode));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobDto> updateJob(@PathVariable String id, @RequestBody JobDto jobDto) {
        return ResponseEntity.ok(jobService.updateJob(id, jobDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable String id) {
        jobService.deleteJob(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/close")
    public ResponseEntity<Void> closeJob(@PathVariable String id) {
        jobService.closeJob(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping(value = "/{id}/apply/{studentId}", consumes = { "multipart/form-data" })
    public ResponseEntity<JobApplicantDto> applyForJob(
            @PathVariable String id,
            @PathVariable String studentId,
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam(value = "linkedin", required = false) String linkedin,
            @RequestParam(value = "skills", required = false) List<String> skills,
            @RequestParam(value = "note", required = false) String note,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        JobApplicantDto applicantDto = new JobApplicantDto();
        applicantDto.setName(name);
        applicantDto.setEmail(email);
        applicantDto.setPhone(phone);
        applicantDto.setLinkedin(linkedin);
        applicantDto.setSkills(skills);
        applicantDto.setNote(note);
        return ResponseEntity.ok(jobService.applyForJob(id, studentId, applicantDto, file));
    }

    @GetMapping("/applicants/{applicantId}/download-resume")
    public ResponseEntity<byte[]> downloadResume(@PathVariable String applicantId) {
        com.lms.jobservice.model.JobApplicant applicant = jobService.getApplicantEntityById(applicantId);
        if (applicant.getResumeData() == null || applicant.getResumeData().length == 0) {
            return ResponseEntity.notFound().build();
        }
        
        String contentType = applicant.getResumeType() != null ? applicant.getResumeType() : "application/pdf";
        String fileName = applicant.getName().replaceAll("\\s+", "_") + "_resume";
        if (contentType.equals("application/pdf")) {
            fileName += ".pdf";
        }

        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                .header(org.springframework.http.HttpHeaders.CONTENT_TYPE, contentType)
                .body(applicant.getResumeData());
    }

    @PostMapping("/{id}/save/{studentId}")
    public ResponseEntity<Void> saveJob(@PathVariable String id, @PathVariable String studentId) {
        jobService.saveJob(id, studentId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/unsave/{studentId}")
    public ResponseEntity<Void> unsaveJob(@PathVariable String id, @PathVariable String studentId) {
        jobService.unsaveJob(id, studentId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/saved/{studentId}")
    public ResponseEntity<List<JobDto>> getSavedJobs(@PathVariable String studentId) {
        return ResponseEntity.ok(jobService.getSavedJobs(studentId));
    }

    @PutMapping("/applicants/{applicantId}/status")
    public ResponseEntity<Void> updateApplicantStatus(@PathVariable String applicantId, @RequestBody Map<String, String> request) {
        jobService.updateApplicantStatus(applicantId, request.get("status"));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/applicants/{applicantId}/note")
    public ResponseEntity<Void> updateApplicantNote(@PathVariable String applicantId, @RequestBody Map<String, String> request) {
        jobService.updateApplicantNote(applicantId, request.get("note"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/extract-pdf")
    public ResponseEntity<JobDto> extractPdf(@RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(pdfExtractionService.extractJobDetails(file));
    }
}
