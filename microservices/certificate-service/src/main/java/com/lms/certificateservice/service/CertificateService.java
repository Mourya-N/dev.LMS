package com.lms.certificateservice.service;

import com.lms.certificateservice.client.CourseClient;
import com.lms.certificateservice.controller.CertificatePdfGenerator;
import com.lms.certificateservice.client.UserClient;
import com.lms.certificateservice.client.ProgressClient;
import com.lms.certificateservice.client.AssignmentClient;
import com.lms.certificateservice.client.ExamClient;
import com.lms.certificateservice.dto.CertificateResponse;
import com.lms.certificateservice.dto.CourseDto;
import com.lms.certificateservice.dto.UserResponse;
import com.lms.certificateservice.dto.ProgressDto;
import com.lms.certificateservice.dto.EligibilityResponse;
import com.lms.certificateservice.exception.CertificateException;
import com.lms.certificateservice.model.Certificate;
import com.lms.certificateservice.repository.CertificateRepository;
import feign.FeignException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
    public class CertificateService {
    private final CertificateRepository repository;
    private final CertificatePdfGenerator pdfGenerator;
    private final UserClient userClient;
    private final CourseClient courseClient;
    private final ProgressClient progressClient;
    private final AssignmentClient assignmentClient;
    private final ExamClient examClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public CertificateService(CertificateRepository repository, CertificatePdfGenerator pdfGenerator,
                              UserClient userClient, CourseClient courseClient,
                              ProgressClient progressClient, AssignmentClient assignmentClient, ExamClient examClient,
                              KafkaTemplate<String, Object> kafkaTemplate) {
        this.repository = repository;
        this.pdfGenerator = pdfGenerator;
        this.userClient = userClient;
        this.courseClient = courseClient;
        this.progressClient = progressClient;
        this.assignmentClient = assignmentClient;
        this.examClient = examClient;
        this.kafkaTemplate = kafkaTemplate;
    }


    public CertificateResponse generateCertificate(Long userId, String courseId, boolean approvedByAdmin) {
        try {
            log.info("✅ Entering generateCertificate: userId={}, courseId={}, approved={}", userId, courseId, approvedByAdmin);
            
            // Bypassing eligibility check to allow manual release requests from students
            // if (!approvedByAdmin) {
            //     checkEligibility(userId, courseId);
            // }
            
            // Fetch student name and course details using Feign clients
            CourseDto course = courseClient.getCourseById(courseId);
            log.info("✅ Course name: " + course.getTitle());

            UserResponse user = userClient.getUserById(userId);
            log.info("✅ User name: " + user.getName());

            // Generate/regenerate the certificate file
            String fileUrl = pdfGenerator.createCertificate(user.getName(), course.getTitle(), user.getCollegeName(), course.getCertificateSampleUrl());

            // Check if certificate already exists
            Optional<Certificate> existing = repository.findByUserIdAndCourseId(userId, courseId);
            if (existing.isPresent()) {
                Certificate cert = existing.get();
                cert.setApprovedByAdmin(approvedByAdmin);
                cert.setIssueDate(LocalDate.now());
                cert.setUrl(fileUrl);
                Certificate saved = repository.save(cert);
                log.info("✅ Updated existing certificate: approved={}", approvedByAdmin);
                if (approvedByAdmin) {
                    sendCertificateNotification(saved);
                }
                return new CertificateResponse(saved.getId(), saved.getUrl(), saved.getIssueDate(), saved.isApprovedByAdmin());
            }

            Certificate cert = new Certificate(null, userId, courseId, fileUrl, LocalDate.now(), approvedByAdmin);
            Certificate saved = repository.save(cert);
            log.info("✅ Certificate generated");
            if (approvedByAdmin) {
                sendCertificateNotification(saved);
            }
            return new CertificateResponse(saved.getId(), saved.getUrl(), saved.getIssueDate(), saved.isApprovedByAdmin());
        } catch (FeignException.BadRequest ex) {
            String errorMessage = ex.contentUTF8();
            log.error(errorMessage);
            throw new CertificateException(errorMessage);
        } catch (FeignException ex) {
            log.error("Feign error: {}", ex.getMessage());
            throw new CertificateException("Failed to fetch data from client: " + ex.getMessage());
        } catch (Exception ex) {
            log.error("Internal error: {}", ex.getMessage());
            throw new CertificateException(ex.getMessage());
        }
    }

    public CertificateResponse generateCertificate(Long userId, String courseId) {
        return generateCertificate(userId, courseId, false);
    }

    public ResponseEntity<?> getCertificate(Long userId, String courseId) {
        Optional<Certificate> optCert = repository.findByUserIdAndCourseId(userId, courseId);
        Certificate cert;
        if (optCert.isEmpty()) {
            // Auto-generate certificate but with approvedByAdmin = false
            try {
                CertificateResponse resp = generateCertificate(userId, courseId, false);
                cert = repository.findById(resp.getId()).orElseThrow(() -> new CertificateException("Failed to find generated certificate"));
            } catch (Exception e) {
                throw new CertificateException("Failed to auto-generate certificate: " + e.getMessage());
            }
        } else {
            cert = optCert.get();
        }

        CertificateResponse response = new CertificateResponse(
                cert.getId(),
                cert.getUrl(),
                cert.getIssueDate(),
                cert.isApprovedByAdmin()
        );
        return ResponseEntity.ok(response);
    }
    public String approveCertificate(String certId) {
             Certificate cert = repository.findById(certId).orElseThrow(() -> new CertificateException("Not found"));
             cert.setApprovedByAdmin(true);
             Certificate saved = repository.save(cert);
             log.info("✅  Admin Approved certificate");
             sendCertificateNotification(saved);
             return "Certificate approved";
         }
        public List<Certificate> getCertificatesByUser(Long userId) {
                return repository.findByUserId(userId);
            }
            public List<Certificate> getCertificatesByCourse(String courseId) {
                return repository.findByCourseId(courseId);
            }

            public Optional<Certificate> getCertificateById(String id) {
                return repository.findById(id);
            }

            public List<Certificate> getPendingCertificates() {
                return repository.findByApprovedByAdminFalse();
            }

            private void checkEligibility(Long userId, String courseId) {
                // 1. Check Course Video Progress (must be 100%)
                try {
                    ResponseEntity<ProgressDto> progressResp = progressClient.getProgress(userId, courseId);
                    if (progressResp.getBody() == null || progressResp.getBody().getCompletionPercentage() < 100.0) {
                        throw new CertificateException("Cannot generate certificate: You must complete 100% of the course videos first.");
                    }
                } catch (FeignException.NotFound e) {
                    throw new CertificateException("Cannot generate certificate: No progress record found. Please complete the course videos.");
                } catch (Exception e) {
                    log.error("Failed to verify course progress: {}", e.getMessage());
                    if (e instanceof CertificateException) {
                        throw (CertificateException) e;
                    }
                    throw new CertificateException("Failed to verify course progress: " + e.getMessage());
                }

                // 2. Check Assignments and Tasks (must be completed)
                try {
                    ResponseEntity<Boolean> assignmentsResp = assignmentClient.checkCompletion(String.valueOf(userId), courseId);
                    if (assignmentsResp.getBody() == null || !assignmentsResp.getBody()) {
                        throw new CertificateException("Cannot generate certificate: You must complete all assignments and tasks for this course.");
                    }
                } catch (Exception e) {
                    log.error("Failed to verify assignments: {}", e.getMessage());
                    if (e instanceof CertificateException) {
                        throw (CertificateException) e;
                    }
                    throw new CertificateException("Failed to verify assignments: " + e.getMessage());
                }

                // 3. Check Exams (must be cleared/passed successfully)
                try {
                    ResponseEntity<Boolean> examsResp = examClient.checkCompletion(userId, courseId);
                    if (examsResp.getBody() == null || !examsResp.getBody()) {
                        throw new CertificateException("Cannot generate certificate: You must clear/pass all exams for this course successfully.");
                    }
                } catch (Exception e) {
                    log.error("Failed to verify exams: {}", e.getMessage());
                    if (e instanceof CertificateException) {
                        throw (CertificateException) e;
                    }
                    throw new CertificateException("Failed to verify exams: " + e.getMessage());
                }
            }

            public EligibilityResponse checkDetailedEligibility(Long userId, String courseId) {
                boolean videosCompleted = false;
                boolean assignmentsCompleted = false;
                boolean examsCompleted = false;

                // 1. Check Course Video Progress (must be 100%)
                try {
                    ResponseEntity<ProgressDto> progressResp = progressClient.getProgress(userId, courseId);
                    if (progressResp.getBody() != null && progressResp.getBody().getCompletionPercentage() >= 100.0) {
                        videosCompleted = true;
                    }
                } catch (Exception e) {
                    log.error("Failed to verify course progress: {}", e.getMessage());
                }

                // 2. Check Assignments and Tasks (must be completed)
                try {
                    ResponseEntity<Boolean> assignmentsResp = assignmentClient.checkCompletion(String.valueOf(userId), courseId);
                    if (assignmentsResp.getBody() != null && assignmentsResp.getBody()) {
                        assignmentsCompleted = true;
                    }
                } catch (Exception e) {
                    log.error("Failed to verify assignments: {}", e.getMessage());
                }

                // 3. Check Exams (must be cleared/passed successfully)
                try {
                    ResponseEntity<Boolean> examsResp = examClient.checkCompletion(userId, courseId);
                    if (examsResp.getBody() != null && examsResp.getBody()) {
                        examsCompleted = true;
                    }
                } catch (Exception e) {
                    log.error("Failed to verify exams: {}", e.getMessage());
                }

                boolean eligible = videosCompleted && assignmentsCompleted && examsCompleted;
                return new EligibilityResponse(eligible, videosCompleted, assignmentsCompleted, examsCompleted);
            }

            public void unissueCertificate(Long userId, String courseId) {
                Optional<Certificate> optCert = repository.findByUserIdAndCourseId(userId, courseId);
                if (optCert.isPresent()) {
                    repository.delete(optCert.get());
                    log.info("✅ Certificate unissued for userId={}, courseId={}", userId, courseId);
                } else {
                    throw new CertificateException("No issued certificate found for the user and course");
                }
            }

            private void sendCertificateNotification(Certificate cert) {
                if (cert == null || !cert.isApprovedByAdmin()) {
                    return;
                }
                try {
                    UserResponse user = userClient.getUserById(cert.getUserId());
                    CourseDto course = courseClient.getCourseById(cert.getCourseId());
                    if (user == null || user.getEmail() == null) {
                        log.warn("Could not send certificate notification: User email is null");
                        return;
                    }

                    java.util.Map<String, Object> event = new java.util.HashMap<>();
                    event.put("eventType", "CERTIFICATE_ISSUED");
                    event.put("type", "EMAIL");
                    event.put("userId", cert.getUserId());
                    event.put("email", user.getEmail());
                    event.put("name", user.getName());
                    event.put("courseName", course.getTitle());
                    event.put("certificateId", cert.getId());
                    event.put("certificateUrl", cert.getUrl());

                    kafkaTemplate.send("lms-notifications", event);
                    log.info("📤 Successfully sent certificate issuance Kafka notification event for student: {}", user.getEmail());
                } catch (Exception e) {
                    log.error("💥 Failed to send certificate notification event to Kafka: {}", e.getMessage(), e);
                }
            }

            public byte[] downloadCertificatePdf(String certId) {
                log.info("Regenerating PDF bytes for certificate id={}", certId);
                Optional<Certificate> optCert = repository.findById(certId);
                if (optCert.isEmpty()) {
                    throw new CertificateException("Certificate not found: " + certId);
                }
                Certificate cert = optCert.get();
                UserResponse user = userClient.getUserById(cert.getUserId());
                CourseDto course = courseClient.getCourseById(cert.getCourseId());

                String studentName  = user   != null ? user.getName()            : "Student";
                String courseName   = course != null ? course.getTitle()          : "Course";
                String collegeName  = (user  != null && user.getCollegeName() != null) ? user.getCollegeName() : "";
                String sampleUrl    = course != null ? course.getCertificateSampleUrl() : null;

                return pdfGenerator.createCertificateBytes(studentName, courseName, collegeName, sampleUrl);
            }

            public String getCertificateViewContent(String path) {
                log.info("Fetching certificate metadata view content for path: {}", path);
                Optional<Certificate> optCert = repository.findByUrl(path);
                if (optCert.isEmpty() && path.startsWith("/")) {
                    optCert = repository.findByUrl(path.substring(1));
                }
                if (optCert.isEmpty() && !path.startsWith("/")) {
                    optCert = repository.findByUrl("/" + path);
                }
                
                if (optCert.isEmpty()) {
                    log.error("Certificate not found in database for path: {}", path);
                    throw new CertificateException("Certificate not found in database for path: " + path);
                }
                
                Certificate cert = optCert.get();
                UserResponse user = userClient.getUserById(cert.getUserId());
                CourseDto course = courseClient.getCourseById(cert.getCourseId());
                
                String studentName = user != null ? user.getName() : "Student";
                String courseName = course != null ? course.getTitle() : "Course";
                String collegeName = (user != null && user.getCollegeName() != null) ? user.getCollegeName() : "";
                String dateStr = cert.getIssueDate() != null ? cert.getIssueDate().toString() : LocalDate.now().toString();
                
                return "Awarded to: " + studentName + "\n" +
                       "For completing: " + courseName + "\n" +
                       "from " + collegeName + "\n" +
                       "Date: " + dateStr;
            }
        }
