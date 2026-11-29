
package com.lms.jobservice.service;

import com.lms.jobservice.dto.JobApplicantDto;
import com.lms.jobservice.dto.JobDto;
import com.lms.jobservice.model.Job;
import com.lms.jobservice.model.JobApplicant;
import com.lms.jobservice.model.SavedJob;
import com.lms.jobservice.repository.JobApplicantRepository;
import com.lms.jobservice.repository.JobRepository;
import com.lms.jobservice.repository.SavedJobRepository;
import com.lms.jobservice.client.ResumeBuilderClient;
import com.lms.jobservice.client.StorageClient;
import com.lms.jobservice.dto.ResumeDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import com.lms.jobservice.client.UserClient;
import com.lms.jobservice.client.NotificationClient;
import com.lms.jobservice.dto.StudentResponseDto;
import com.lms.jobservice.dto.JobNotificationRequestDto;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobService {

    private final JobRepository jobRepository;
    private final JobApplicantRepository applicantRepository;
    private final SavedJobRepository savedJobRepository;
    private final ResumeBuilderClient resumeBuilderClient;
    private final StorageClient storageClient;
    private final UserClient userClient;
    private final NotificationClient notificationClient;

    @Value("${file.upload-dir:uploads/}")
    private String uploadDir;

    private String saveFileToDisk(MultipartFile file) {
        if (file == null || file.isEmpty())
            return null;
        try {
            String fileId = UUID.randomUUID().toString();
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                    : ".pdf";

            String storedFileName = "resume_" + fileId + fileExtension;
            String storagePath = Paths.get(uploadDir, storedFileName).toString();

            File destination = new File(storagePath);
            destination.getParentFile().mkdirs();
            try (FileOutputStream fos = new FileOutputStream(destination)) {
                fos.write(file.getBytes());
            }
            return "/" + storagePath.replace("\\", "/");
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file: " + e.getMessage(), e);
        }
    }

    private void saveLocalFallback(byte[] pdfBytes, String storedFileName, JobApplicant applicant) {
        try {
            String storagePath = Paths.get(uploadDir, storedFileName).toString();
            File destination = new File(storagePath);
            destination.getParentFile().mkdirs();
            try (FileOutputStream fos = new FileOutputStream(destination)) {
                fos.write(pdfBytes);
            }
            applicant.setResumeUrl("/" + storagePath.replace("\\", "/"));
        } catch (IOException ex) {
            log.error("Failed to save fallback file to disk: {}", ex.getMessage());
        }
    }

    public List<JobDto> getAllJobs() {
        return jobRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<JobDto> getJobsByAdmin(String adminId) {
        return jobRepository.findByAdminId(adminId).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public JobDto getJobById(String id) {
        Job job = jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found"));
        return mapToDto(job);
    }

    @Transactional
    public JobDto createJob(JobDto jobDto, String adminId, String instituteCode) {
        Job job = new Job();
        job.setAdminId(adminId);
        updateJobEntity(job, jobDto);
        job.setStatus("Active");
        job.setApplicantCount(0);
        Job saved = jobRepository.save(job);
        
        triggerJobCreatedNotification(saved, instituteCode);

        return mapToDto(saved);
    }

    private void triggerJobCreatedNotification(Job job, String instituteCode) {
        new Thread(() -> {
            try {
                log.info("📢 Fetching all students from user-service to notify about new job: {}", job.getTitle());
                List<StudentResponseDto> students = userClient.getAllStudents();
                if (students == null || students.isEmpty()) {
                    log.warn("⚠️ No students found to notify about new job: {}", job.getId());
                    return;
                }

                List<String> jdPoints = extractJdPoints(job);
                String skillsString = job.getSkills() != null ? job.getSkills() : "N/A";
                String salaryString = "Not Disclosed";
                if (job.getSalaryMin() != null && job.getSalaryMax() != null) {
                    salaryString = job.getSalaryMin() + " - " + job.getSalaryMax() + " LPA";
                } else if (job.getSalary() != null) {
                    salaryString = job.getSalary() + " LPA";
                }

                for (StudentResponseDto student : students) {
                    if (student.getEmail() == null || student.getEmail().isBlank()) {
                        continue;
                    }
                    
                    JobNotificationRequestDto req = JobNotificationRequestDto.builder()
                            .notificationType("JOB_CREATED")
                            .email(student.getEmail())
                            .name(student.getName())
                            .companyName(job.getCompany())
                            .role(job.getTitle())
                            .ctc(salaryString)
                            .location(job.getLocation())
                            .skillsRequired(skillsString)
                            .jobId(job.getId())
                            .jdPoints(jdPoints)
                            .login_url("http://localhost:5173") 
                            .build();

                    try {
                        notificationClient.sendNotification(req, instituteCode != null ? instituteCode : "default");
                    } catch (Exception ex) {
                        log.error("❌ Failed to send email to student {}: {}", student.getEmail(), ex.getMessage());
                    }
                }
                log.info("✅ Finished sending job opening notifications to all {} students.", students.size());
            } catch (Exception ex) {
                log.error("❌ Failed to process job alert notifications: {}", ex.getMessage(), ex);
            }
        }).start();
    }

    private List<String> extractJdPoints(Job job) {
        List<String> points = new ArrayList<>();
        if (job.getRequirements() != null && !job.getRequirements().isBlank()) {
            for (String p : job.getRequirements().split("\n")) {
                if (!p.trim().isEmpty()) {
                    points.add(p.trim());
                }
            }
        }
        if (points.size() < 3 && job.getDescription() != null && !job.getDescription().isBlank()) {
            for (String p : job.getDescription().split("\n")) {
                if (!p.trim().isEmpty()) {
                    points.add(p.trim());
                }
            }
        }
        return points.stream().limit(4).collect(Collectors.toList());
    }

    @Transactional
    public JobDto updateJob(String id, JobDto jobDto) {
        Job job = jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found"));
        updateJobEntity(job, jobDto);
        return mapToDto(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(String id) {
        jobRepository.deleteById(id);
    }

    @Transactional
    public void closeJob(String id) {
        Job job = jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found"));
        job.setStatus("Closed");
        jobRepository.save(job);
    }

    @Transactional
    public JobApplicantDto applyForJob(String jobId, String studentId, JobApplicantDto applicantDto,
            MultipartFile file) {
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));

        if (applicantRepository.findByJobIdAndStudentId(jobId, studentId).isPresent()) {
            throw new RuntimeException("Already applied");
        }

        JobApplicant applicant = new JobApplicant();
        applicant.setJobId(jobId);
        applicant.setStudentId(studentId);
        applicant.setName(applicantDto.getName());
        applicant.setInitials(applicantDto.getInitials());
        applicant.setEmail(applicantDto.getEmail());
        applicant.setPhone(applicantDto.getPhone());
        applicant.setLinkedin(applicantDto.getLinkedin());
        applicant.setAppliedDate(LocalDate.now());
        applicant.setSkills(applicantDto.getSkills() != null ? String.join(",", applicantDto.getSkills()) : "");
        applicant.setStatus("Pending");
        applicant.setNote(applicantDto.getNote() != null ? applicantDto.getNote() : "");

        if (file != null && !file.isEmpty()) {
            try {
                applicant.setResumeData(file.getBytes());
                applicant.setResumeType(file.getContentType() != null ? file.getContentType() : "application/pdf");
                // Set placeholder URL, we will use applicant ID to download it.
                // We don't have the applicant ID yet until it's saved, so we'll update it later or just set a generic flag.
                applicant.setResumeUrl("/api/jobs/applicants/DOWNLOAD");
            } catch (Exception e) {
                log.error("Failed to read uploaded resume file bytes", e);
            }
        } else {
            try {
                List<ResumeDto> resumes = resumeBuilderClient.getResumesByUser(studentId);
                if (resumes != null && !resumes.isEmpty()) {
                    ResumeDto savedResume = resumes.get(0);
                    byte[] pdfBytes = resumeBuilderClient.downloadResumePdf(savedResume.getId());
                    if (pdfBytes != null && pdfBytes.length > 0) {
                        applicant.setResumeData(pdfBytes);
                        applicant.setResumeType("application/pdf");
                        applicant.setResumeUrl("/api/jobs/applicants/DOWNLOAD");
                    }
                }
            } catch (Exception e) {
                log.error("Failed to fetch/download resume from resume-builder-service: {}", e.getMessage());
            }
        }

        JobApplicant saved = applicantRepository.save(applicant);
        
        if ("/api/jobs/applicants/DOWNLOAD".equals(saved.getResumeUrl())) {
            saved.setResumeUrl("/api/jobs/applicants/" + saved.getId() + "/download-resume");
            saved = applicantRepository.save(saved);
        }

        job.setApplicantCount(job.getApplicantCount() + 1);
        jobRepository.save(job);

        return mapApplicantToDto(saved);
    }

    @Transactional
    public void saveJob(String jobId, String studentId) {
        if (savedJobRepository.findByStudentIdAndJobId(studentId, jobId).isEmpty()) {
            SavedJob savedJob = new SavedJob();
            savedJob.setJobId(jobId);
            savedJob.setStudentId(studentId);
            savedJobRepository.save(savedJob);
        }
    }

    @Transactional
    public void unsaveJob(String jobId, String studentId) {
        savedJobRepository.deleteByStudentIdAndJobId(studentId, jobId);
    }

    public List<JobDto> getSavedJobs(String studentId) {
        List<String> jobIds = savedJobRepository.findByStudentId(studentId)
                .stream().map(SavedJob::getJobId).collect(Collectors.toList());
        return jobRepository.findAllById(jobIds).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public void updateApplicantStatus(String applicantId, String status) {
        JobApplicant applicant = applicantRepository.findById(applicantId).orElseThrow();
        applicant.setStatus(status);
        applicantRepository.save(applicant);
    }

    @Transactional
    public void updateApplicantNote(String applicantId, String note) {
        JobApplicant applicant = applicantRepository.findById(applicantId).orElseThrow();
        applicant.setNote(note);
        applicantRepository.save(applicant);
    }

    public JobApplicantDto getApplicantById(String applicantId) {
        JobApplicant applicant = applicantRepository.findById(applicantId)
                .orElseThrow(() -> new RuntimeException("Applicant not found"));
        return mapApplicantToDto(applicant);
    }

    public JobApplicant getApplicantEntityById(String applicantId) {
        return applicantRepository.findById(applicantId)
                .orElseThrow(() -> new RuntimeException("Applicant not found"));
    }

    public long getTotalJobs() {
        return jobRepository.count();
    }

    public List<JobDto> getJobsByCompany(String companyName) {
        return jobRepository.findByCompany(companyName).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public long getTotalApplicants(String jobId) {
        return applicantRepository.countByJobId(jobId);
    }

    public List<JobApplicantDto> getPlacedStudents(String jobId) {
        return applicantRepository.findByJobIdAndStatus(jobId, "Accepted").stream()
                .map(this::mapApplicantToDto)
                .collect(Collectors.toList());
    }

    public long getUniqueCompanyCount() {
        return jobRepository.countUniqueCompanies();
    }

    private void updateJobEntity(Job job, JobDto dto) {
        job.setCompany(dto.getCompany());
        job.setCompanyInitial(dto.getCompanyInitial());
        job.setTitle(dto.getTitle());
        job.setLocation(dto.getLocation());
        job.setLocationType(dto.getLocationType());
        job.setJobType(dto.getJobType());
        job.setExperience(dto.getExperience());
        job.setSalaryMin(dto.getSalaryMin());
        job.setSalaryMax(dto.getSalaryMax());
        job.setSalary(dto.getSalary());
        job.setSkills(dto.getSkills() != null ? String.join(",", dto.getSkills()) : "");
        job.setDeadline(dto.getDeadline());
        job.setDescription(dto.getDescription());
        job.setResponsibilities(dto.getResponsibilities());
        job.setRequirements(dto.getRequirements());
        job.setOpenings(dto.getOpenings() != null ? dto.getOpenings() : 1);
        job.setUrgent(dto.getUrgent() != null ? dto.getUrgent() : false);
        job.setCompanySize(dto.getCompanySize());
        job.setIndustry(dto.getIndustry());
        job.setFounded(dto.getFounded());
    }

    private JobDto mapToDto(Job job) {
        JobDto dto = new JobDto();
        dto.setId(job.getId());
        dto.setAdminId(job.getAdminId());
        dto.setCompany(job.getCompany());
        dto.setCompanyInitial(job.getCompanyInitial());
        dto.setTitle(job.getTitle());
        dto.setLocation(job.getLocation());
        dto.setLocationType(job.getLocationType());
        dto.setJobType(job.getJobType());
        dto.setExperience(job.getExperience());
        dto.setSalaryMin(job.getSalaryMin());
        dto.setSalaryMax(job.getSalaryMax());
        dto.setSalary(job.getSalary());
        dto.setSkills(job.getSkills() != null && !job.getSkills().isEmpty() ? Arrays.asList(job.getSkills().split(","))
                : List.of());
        dto.setDeadline(job.getDeadline());
        dto.setDescription(job.getDescription());
        dto.setResponsibilities(job.getResponsibilities());
        dto.setRequirements(job.getRequirements());
        dto.setStatus(job.getStatus());
        dto.setApplicantCount(job.getApplicantCount());
        dto.setOpenings(job.getOpenings());
        dto.setUrgent(job.getUrgent());
        dto.setCompanySize(job.getCompanySize());
        dto.setIndustry(job.getIndustry());
        dto.setFounded(job.getFounded());

        // Fetch applicants
        List<JobApplicant> applicants = applicantRepository.findByJobId(job.getId());
        dto.setApplicants(applicants.stream().map(this::mapApplicantToDto).collect(Collectors.toList()));

        // Fetch savedBy student IDs
        List<String> savedBy = savedJobRepository.findByJobId(job.getId()).stream()
                .map(SavedJob::getStudentId)
                .collect(Collectors.toList());
        dto.setSavedBy(savedBy);

        return dto;
    }

    private JobApplicantDto mapApplicantToDto(JobApplicant applicant) {
        JobApplicantDto dto = new JobApplicantDto();
        dto.setId(applicant.getId());
        dto.setJobId(applicant.getJobId());
        dto.setStudentId(applicant.getStudentId());
        dto.setName(applicant.getName());
        dto.setInitials(applicant.getInitials());
        dto.setEmail(applicant.getEmail());
        dto.setPhone(applicant.getPhone());
        dto.setLinkedin(applicant.getLinkedin());
        dto.setAppliedDate(applicant.getAppliedDate());
        dto.setSkills(applicant.getSkills() != null && !applicant.getSkills().isEmpty()
                ? Arrays.asList(applicant.getSkills().split(","))
                : List.of());
        dto.setStatus(applicant.getStatus());
        dto.setNote(applicant.getNote());
        dto.setResumeUrl(applicant.getResumeUrl());
        return dto;
    }
}
