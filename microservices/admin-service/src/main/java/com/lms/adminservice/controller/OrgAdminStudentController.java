package com.lms.adminservice.controller;

import com.lms.adminservice.dto.BulkRegisterResult;
import com.lms.adminservice.dto.payload.ApiResponse;
import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.enums.LearningMode;
import com.lms.adminservice.exception.ResourceNotFoundException;
import com.lms.adminservice.model.Student;
import com.lms.adminservice.service.OrgAdminStudentService;
import com.lms.adminservice.repository.StudentRepository;
import com.lms.adminservice.util.CsvParser;
import com.lms.adminservice.dto.StudentInfo;
import com.lms.adminservice.dto.ChangePasswordRequest;
import org.springframework.security.core.Authentication;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import com.lms.adminservice.dto.response.StudentDto;
import com.lms.adminservice.util.JwtUtil;
import com.lms.adminservice.model.Student;
import org.springframework.security.crypto.password.PasswordEncoder;
import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/orgs")
@RequiredArgsConstructor
@Slf4j
public class OrgAdminStudentController {

    private final CsvParser csvParser;
    private final OrgAdminStudentService orgAdminStudentService;
    private final JwtUtil jwtUtil;
    private  final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;


    @GetMapping("/test")
    public ResponseEntity<String> testing() {
        return ResponseEntity.ok("hii");
    }

//    @PostMapping("/register")
//    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
//    public ResponseEntity<ApiResponse<String>> registerStudent(@RequestBody StudentRegisterDTO dto,  @RequestHeader("Authorization") String authorization) {
//        String adminUserId = extractUserIdFromRequest(request);
//        log.info("admin userid "+adminUserId);
//        orgAdminStudentService.registerStudent(dto,adminUserId);
//
//        return ResponseEntity.ok(ApiResponse.success("Student registered successfully", dto.getEmail()));
//    }

    @PostMapping("/register")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public StudentDto registerStudent(@Valid @RequestBody StudentRegisterDTO dto,
                                      @RequestHeader("Authorization") String authorization) {
        String adminUserId = jwtUtil.extractUserIdFromAuthHeader(authorization);
        log.info("admin userid " + adminUserId);
        return orgAdminStudentService.registerStudent(dto, adminUserId);

    }

//    @PostMapping("/register/bulk")
//    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
//    public ResponseEntity<ApiResponse<BulkRegisterResult>> registerBulkStudents(@RequestParam("file") MultipartFile file,HttpServletRequest request) {
//        String adminUserId = extractUserIdFromRequest(request);
//        List<StudentRegisterDTO> students = csvParser.parse(file);
//        BulkRegisterResult result = orgAdminStudentService.bulkRegister(students,adminUserId);
//        return ResponseEntity.ok(ApiResponse.success("Bulk registration completed", result));
//    }

    @PostMapping("/register/student-bulk")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> registerBulkStudents(@RequestParam("file") MultipartFile file,
                                                  @RequestParam(value = "learningMode", required = false, defaultValue = "ONLINE") String learningMode,
                                                  @RequestHeader("Authorization") String authorization) {
        String adminUserId = jwtUtil.extractUserIdFromAuthHeader(authorization);
        List<StudentRegisterDTO> students = csvParser.parse(file, learningMode);
        BulkRegisterResult result = orgAdminStudentService.bulkRegister(students,adminUserId);
        return ResponseEntity.ok(ApiResponse.success("Bulk registration completed", result));
    }

    @PostMapping("/register-course-student")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public StudentDto registerStudentForCourse(@Valid @RequestBody StudentRegisterDTO dto,
                                              @RequestParam("courseId") String courseId,
                                              @RequestHeader("Authorization") String authorization) {
        String adminUserId = jwtUtil.extractUserIdFromAuthHeader(authorization);
        log.info("Admin userid {} registering student for course {}", adminUserId, courseId);
        return orgAdminStudentService.registerStudentForCourse(dto, courseId, adminUserId);
    }

    @PostMapping("/register-course-student-bulk")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<?> registerBulkStudentsForCourse(@RequestParam("file") MultipartFile file,
                                                           @RequestParam("courseId") String courseId,
                                                           @RequestParam(value = "learningMode", required = false, defaultValue = "ONLINE") String learningMode,
                                                           @RequestHeader("Authorization") String authorization) {
        String adminUserId = jwtUtil.extractUserIdFromAuthHeader(authorization);
        log.info("Admin userid {} bulk registering students for course {}", adminUserId, courseId);
        List<StudentRegisterDTO> students = csvParser.parse(file, learningMode);
        BulkRegisterResult result = orgAdminStudentService.bulkRegisterForCourse(students, courseId, adminUserId);
        return ResponseEntity.ok(ApiResponse.success("Bulk registration for course completed", result));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Page<StudentInfo>> searchStudents(
            @RequestParam String query,
            @PageableDefault(size = 10, sort = "name") Pageable pageable,
            HttpServletRequest request
    ) {
        String adminUserId = extractUserIdFromRequest(request);
        Page<StudentInfo> result = orgAdminStudentService.searchStudents(query, adminUserId, pageable);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/students/{studentId}")
    public ResponseEntity<Void> deleteStudentById(@PathVariable Long studentId) {
        orgAdminStudentService.softDeleteStudentById(studentId);
        return ResponseEntity.noContent().build();
    }

    private String extractUserIdFromRequest(HttpServletRequest request){
        String bearerToken = request.getHeader("Authorization");
        if( bearerToken == null && !bearerToken.startsWith("Bearer ")){
            throw new ResourceNotFoundException("JWT token is not valid for extracting the user ID");

        }
        return jwtUtil.extractUserId(bearerToken.substring(7));
    }

    @GetMapping("/get-all-by-admin")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<List<StudentDto>>> getAllByAdmins(HttpServletRequest request) {
        String adminUserId = extractUserIdFromRequest(request);
        String role = extractUserRoleFromRequest(request); // you'll need this
         log.info("Fetching students for role: {} and admin: {}", role, adminUserId);

        List<StudentDto> students;

        if ("SUPER_ADMIN".equalsIgnoreCase(role)) {
            students = orgAdminStudentService.getAllStudents();
        } else {
            students = orgAdminStudentService.getAllStudentsByAdminId(adminUserId);
        }

        return ResponseEntity.ok(ApiResponse.success("Fetched students successfully", students));
    }

    private String extractUserRoleFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");

        if (bearerToken == null || !bearerToken.startsWith("Bearer ")) {
            throw new ResourceNotFoundException("JWT token is not valid for extracting the user role");
        }

        return jwtUtil.extractUserRole(bearerToken.substring(7));
    }

    @GetMapping("/get-all-by-org")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<List<StudentDto>>> getAllStudentByOrg(HttpServletRequest request) {
        String adminUserId = extractUserIdFromRequest(request);
        String role = extractUserRoleFromRequest(request);
        String organizationId = extractOrganizationIdFromRequest(request); // <-- important

        log.info("Fetching students for role: {} and admin: {} org: {}", role, adminUserId, organizationId);

        List<StudentDto> students;

        if ("SUPER_ADMIN".equalsIgnoreCase(role)) {
            students = orgAdminStudentService.getAllStudents();
        } else if ("ORG_ADMIN".equalsIgnoreCase(role)) {
            students = orgAdminStudentService.getAllStudentsByOrganization(organizationId);
        } else {
            throw new AccessDeniedException("Access denied");
        }
        return ResponseEntity.ok(ApiResponse.success("Fetched students successfully", students));
    }
    private String extractOrganizationIdFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");

        if (bearerToken == null || !bearerToken.startsWith("Bearer ")) {
            throw new ResourceNotFoundException("JWT token is not valid for extracting the user role");
        }

        return jwtUtil.extractOrganizationId(bearerToken.substring(7));
    }


    @GetMapping("/{email}")
    public ResponseEntity<Student> getStudentByEmail(@PathVariable String email) {
        return studentRepository.findByEmailWithOrganization(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 1) check existence by mobile
    @GetMapping("/exists-by-phoneNumber/{phoneNumber}")
    public ResponseEntity<Boolean> existsByPhoneNumber(@PathVariable String phoneNumber) {
        boolean exists = studentRepository.existsByPhoneNumber(phoneNumber);
        return ResponseEntity.ok(exists);
    }


    @PutMapping("/change-password")
    @PreAuthorize("hasAnyRole('USER','SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> changePassword(@RequestBody ChangePasswordRequest request, Authentication authentication) {
        System.out.println("Auth Name: " + authentication.getName());
        String email = authentication.getName(); // extracted from JWT
        orgAdminStudentService.changePassword(email, request);
        return ResponseEntity.ok("Password changed successfully");
    }

    // ── Active / Inactive ──────────────────────────────────────────────────────

    @PatchMapping("/students/{studentId}/activate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<StudentDto>> activateStudent(@PathVariable Long studentId) {
        StudentDto updated = orgAdminStudentService.activateStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student activated successfully", updated));
    }

    @PatchMapping("/students/{studentId}/deactivate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<StudentDto>> deactivateStudent(@PathVariable Long studentId) {
        StudentDto updated = orgAdminStudentService.deactivateStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student deactivated successfully", updated));
    }

    /**
     * Update a student's learning mode (ONLINE / OFFLINE).
     * Allows admins to switch a student's access model after initial registration.
     */
    @PatchMapping("/students/{studentId}/learning-mode")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<StudentDto>> updateLearningMode(
            @PathVariable Long studentId,
            @RequestParam("mode") String mode) {
        LearningMode learningMode;
        try {
            learningMode = LearningMode.valueOf(mode.toUpperCase());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.success("Invalid learning mode. Use ONLINE or OFFLINE.", null));
        }
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        student.setLearningMode(learningMode);
        studentRepository.save(student);
        StudentDto dto = StudentDto.builder()
                .id(student.getId())
                .name(student.getName())
                .email(student.getEmail())
                .mobile(student.getPhoneNumber())
                .isActive(student.isActive())
                .restricted(student.isRestricted())
                .allowedCourseId(student.getAllowedCourseId())
                .learningMode(student.getLearningMode().name())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Learning mode updated", dto));
    }
}
