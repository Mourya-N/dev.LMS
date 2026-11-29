package com.lms.adminservice.service.impl;

import com.lms.adminservice.client.EnrollmentClient;
import com.lms.adminservice.client.UserServiceClient;
import com.lms.adminservice.dto.BulkRegisterResult;
import com.lms.adminservice.dto.FailedItem;
import com.lms.adminservice.dto.SuccessItem;
import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.dto.response.StudentDto;
import com.lms.adminservice.dto.ChangePasswordRequest;

import com.lms.adminservice.dto.StudentInfo;
import com.lms.adminservice.exception.ResourceNotFoundException;
import com.lms.adminservice.model.Student;
import com.lms.adminservice.model.Organization;
import com.lms.adminservice.repository.AdminRepository;
import com.lms.adminservice.repository.StudentRepository;
import com.lms.adminservice.service.OrgAdminStudentService;
import com.lms.adminservice.util.JwtUtil;
import com.lms.adminservice.validation.PhoneNumberValidationUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrgAdminStudentServiceImpl implements OrgAdminStudentService {

      private final StudentRepository studentRepository;
      private final AdminRepository adminRepository;
      private final OrgAdminStudentServiceImpl2 orgAdminStudentServiceImpl2;
      private final PasswordEncoder passwordEncoder;
      private final EnrollmentClient enrollmentClient;
      private final UserServiceClient userServiceClient;


      @Autowired
      private JwtUtil jwtUtil;

      public OrgAdminStudentServiceImpl(
              StudentRepository studentRepository,
              AdminRepository adminRepository,
              OrgAdminStudentServiceImpl2 orgAdminStudentServiceImpl2,
              PasswordEncoder passwordEncoder,
              EnrollmentClient enrollmentClient,
              UserServiceClient userServiceClient
             ) {
            this.studentRepository = studentRepository;
            this.adminRepository = adminRepository;
            this.orgAdminStudentServiceImpl2 = orgAdminStudentServiceImpl2;
            this.passwordEncoder= passwordEncoder;
            this.enrollmentClient = enrollmentClient;
            this.userServiceClient = userServiceClient;
      }


      @Override
      public StudentDto registerStudent(StudentRegisterDTO dto, String adminUserId) {
            System.out.println(" Impl 1 " + dto.getPhoneNumber() + " " + dto.getName() + " " + dto.getEmail());
            return orgAdminStudentServiceImpl2.saveProfile(dto, adminUserId);

      }

      @Override
      public BulkRegisterResult bulkRegister(List<StudentRegisterDTO> students, String adminUserId) {
            List<StudentRegisterDTO> validUsers = new ArrayList<>();
            List<FailedItem> failed = new ArrayList<>();

            for (StudentRegisterDTO dto : students) {
                  try {
                        validateUser(dto);
                        validUsers.add(dto);
                  } catch (IllegalArgumentException e) {
                        failed.add(createFailedItem(dto, "Invalid input: " + e.getMessage()));
                  }
            }

            if (validUsers.isEmpty()) {
                  return new BulkRegisterResult(List.of(), failed,List.of());
            }

            return orgAdminStudentServiceImpl2.saveProfiles(validUsers, adminUserId);
      }

      @Override
      @Transactional
      public void softDeleteStudentById(Long studentId) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));
            studentRepository.delete(student);
            try {
                userServiceClient.deleteUser(studentId);
                log.info("Successfully deleted user in user-service for student ID: {}", studentId);
            } catch (Exception e) {
                log.error("Failed to delete user in user-service for student ID {}: {}", studentId, e.getMessage());
            }
      }

      @Override
      public Page<StudentInfo> searchStudents(String query, String adminUserId, Pageable pageable) {
            Organization org = adminRepository.findOrganizationByAdminId(adminUserId);
            String orgId = (org != null) ? org.getId() : null;

            if (query == null || query.isBlank()) {
                  return studentRepository.findAllByOrganizationId(orgId, pageable);
            }

            return studentRepository.searchStudentsWithAccessControl(query, orgId, pageable);
      }

      @Override
      @Transactional
      public StudentDto activateStudent(Long studentId) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));
            student.setActive(true);
            return mapToDto(studentRepository.save(student));
      }

      @Override
      @Transactional
      public StudentDto deactivateStudent(Long studentId) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));
            student.setActive(false);
            return mapToDto(studentRepository.save(student));
      }

      private void validateUser(StudentRegisterDTO dto) {
            if (dto.getEmail() == null || dto.getEmail().trim().isEmpty()) {
                  throw new IllegalArgumentException("Email is required");
            }
            if (dto.getName() == null || dto.getName().trim().isEmpty()) {
                  throw new IllegalArgumentException("Name is required");
            }
            if (dto.getPassword() == null || dto.getPassword().trim().isEmpty()) {
                  throw new IllegalArgumentException("Password is required");
            }
            if (dto.getPhoneNumber() == null || dto.getPhoneNumber().trim().isEmpty()) {
                  throw new IllegalArgumentException("Phone number is required");
            }
            if (!PhoneNumberValidationUtil.isValid(dto.getPhoneNumber())) {
                  throw new IllegalArgumentException("Invalid phone number");
            }
      }

      private FailedItem createFailedItem(StudentRegisterDTO dto, String reason) {
            FailedItem item = new FailedItem();
            item.setDto(dto);
            item.setReason(reason);
            return item;
      }

      @Override
      public List<StudentDto> getAllStudents() {
            return studentRepository.findAll().stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
      }

      @Override
      public List<StudentDto> getAllStudentsByAdminId(String adminId) {
            return studentRepository.findByCreatedByAdminId(adminId).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
      }

      private StudentDto mapToDto(Student student) {
            StudentDto dto = new StudentDto(
                    student.getId(),
                    student.getName(),
                    student.getEmail(),
                    student.getPhoneNumber(),
                    student.getCreatedByAdminId(),
                    student.getPassword(),
                    student.getOrganization() != null ? student.getOrganization().getId().toString() : null,
                    student.isActive(),
                    student.isRestricted(),
                    student.getAllowedCourseId()
            );
            dto.setLearningMode(student.getLearningMode() != null ? student.getLearningMode().name() : "ONLINE");
            return dto;
      }

      @Override
      public List<StudentDto> getAllStudentsByOrganization(String organizationId) {
            return studentRepository.findByOrganizationId(organizationId).stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
      }

      @Override
      public void changePassword(String email, ChangePasswordRequest request) {
            Student user = studentRepository.findByEmail(email)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));

            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                  throw new IllegalArgumentException("Current password is incorrect");
            }

            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            studentRepository.save(user);
      }

      @Override
      public StudentDto registerStudentForCourse(StudentRegisterDTO dto, String courseId, String adminUserId) {
            log.info("Registering student for course: {}", courseId);
            validateUser(dto);
            StudentDto savedStudent = orgAdminStudentServiceImpl2.saveProfileForCourse(dto, courseId, adminUserId);
            try {
                  enrollmentClient.enroll(savedStudent.getId(), courseId);
            } catch (Exception e) {
                  log.error("Failed to enroll student {} in course {}: {}", savedStudent.getId(), courseId, e.getMessage());
                  throw new RuntimeException("Student registered, but enrollment failed: " + e.getMessage());
            }
            return savedStudent;
      }

      @Override
      public BulkRegisterResult bulkRegisterForCourse(List<StudentRegisterDTO> students, String courseId, String adminUserId) {
            log.info("Bulk registering students for course: {}", courseId);
            List<StudentRegisterDTO> validUsers = new ArrayList<>();
            List<FailedItem> failed = new ArrayList<>();

            for (StudentRegisterDTO dto : students) {
                  try {
                        validateUser(dto);
                        validUsers.add(dto);
                  } catch (IllegalArgumentException e) {
                        failed.add(createFailedItem(dto, "Invalid input: " + e.getMessage()));
                  }
            }

            if (validUsers.isEmpty()) {
                  return new BulkRegisterResult(List.of(), failed, List.of());
            }

            BulkRegisterResult result = orgAdminStudentServiceImpl2.saveProfilesForCourse(validUsers, courseId, adminUserId);

            for (StudentDto studentDto : result.getStudentDetails()) {
                  try {
                        enrollmentClient.enroll(studentDto.getId(), courseId);
                  } catch (Exception e) {
                        log.error("Failed to enroll student {} in course {}: {}", studentDto.getId(), courseId, e.getMessage());
                  }
            }
            return result;
      }

}
