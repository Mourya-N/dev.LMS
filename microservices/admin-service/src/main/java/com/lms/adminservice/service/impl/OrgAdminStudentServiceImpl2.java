package com.lms.adminservice.service.impl;

import com.lms.adminservice.dto.BulkRegisterResult;
import com.lms.adminservice.client.UserServiceClient;
import com.lms.adminservice.dto.FailedItem;
import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.exception.PhoneNumberAlreadyExistsException;
import com.lms.adminservice.model.Organization;
import com.lms.adminservice.repository.AdminRepository;
import com.lms.adminservice.model.Organization;
import java.util.Collections;

import com.lms.adminservice.dto.response.StudentResponseDTO;
import com.lms.adminservice.dto.response.StudentDto;
import  com.lms.adminservice.dto.SuccessItem;
import com.lms.adminservice.exception.EmailAlreadyExistsException;
import com.lms.adminservice.exception.ResourceNotFoundException;
import com.lms.adminservice.mapper.StudentMapper;
import com.lms.adminservice.model.Student;
import com.lms.adminservice.repository.StudentRepository;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;


import org.springframework.kafka.core.KafkaTemplate;
import com.lms.adminservice.dto.NotificationEvent;
import com.lms.adminservice.client.NotificationClient;

@Service
@Slf4j
//@AllArgsConstructor
public class OrgAdminStudentServiceImpl2 {

      private final StudentRepository studentRepository;
      private final StudentMapper studentMapper;
      private final PasswordEncoder passwordEncoder;
      private final AdminRepository adminRepository;
      private final UserServiceClient userServiceClient;
      private final KafkaTemplate<String, Object> kafkaTemplate;
      private final NotificationClient notificationClient;


      public OrgAdminStudentServiceImpl2(StudentRepository studentRepository, StudentMapper studentMapper, PasswordEncoder passwordEncoder, AdminRepository adminRepository,UserServiceClient userServiceClient, KafkaTemplate<String, Object> kafkaTemplate, NotificationClient notificationClient) {
            this.studentRepository = studentRepository;
            this.studentMapper = studentMapper;
            this.passwordEncoder = passwordEncoder;
            this.adminRepository = adminRepository;
            this.userServiceClient= userServiceClient;
            this.kafkaTemplate = kafkaTemplate;
            this.notificationClient = notificationClient;
      }

      public StudentDto saveProfile(StudentRegisterDTO request, String adminUserId) {
            Student student = studentMapper.map(request);
            log.info("pasword "+ student.getPassword());
            // ------------------------------------------------------------------------
            Organization organization = adminRepository.findOrganizationByAdminId(adminUserId);
            student.setOrganization(organization);
            student.setCreatedByAdminId(adminUserId);
            String encodedPassword = passwordEncoder.encode(student.getPassword());
            student.setPassword(encodedPassword);
            log.info("pasword "+encodedPassword);
            student.setDeleted(false);
            if (studentRepository.existsByEmail(student.getEmail())) {
                  throw new EmailAlreadyExistsException(
                          String.format("Email already exists: %s", student.getEmail())
                  );
            }

            if (studentRepository.existsByPhoneNumber(student.getPhoneNumber())) {
                  throw new PhoneNumberAlreadyExistsException(
                          String.format("Phone number already exists: %s", student.getPhoneNumber())
                  );
            }

            // Prepare DTO for user-service (include learningMode)
            String learningModeValue = student.getLearningMode() != null
                    ? student.getLearningMode().name()
                    : "ONLINE";
            StudentDto dto = new StudentDto(
                    student.getName(),
                    student.getEmail(),
                    student.getPhoneNumber(),
                    student.getCreatedByAdminId(),
                    student.getPassword(),
                    student.getOrganization() != null ? student.getOrganization().getId().toString() : null,
                    student.isActive(),
                    student.isRestricted(),
                    student.getAllowedCourseId(),
                    learningModeValue
            );

            StudentDto createdUser;
            try {
                  log.info("Calling user-service for {}", student.getEmail());
                  createdUser = userServiceClient.createUsers(dto).getBody();
                  if (createdUser == null || createdUser.getId() == null) {
                        throw new RuntimeException("User service did not return generated ID");
                  }
            } catch (Exception e) {
                  log.error("User service failed: {}", e.getMessage());
                  throw new RuntimeException("User creation failed in user-service: " + e.getMessage());
            }

            student.setId(createdUser.getId());
            Student saved = studentRepository.save(student);

            dto.setId(saved.getId());

            try {
                  java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
                  reqMap.put("email", student.getEmail());
                  reqMap.put("name", student.getName());
                  reqMap.put("userId", student.getId());
                  reqMap.put("userType", "STUDENT");
                  reqMap.put("notificationType", "STUDENT_REGISTERED");
                  reqMap.put("channelType", "EMAIL");
                  reqMap.put("orgName", organization != null ? organization.getName() : null);
                  reqMap.put("password", request.getPassword());
                  
                  log.info("Sending student registration welcome email via REST to notification-service: {}", student.getEmail());
                  notificationClient.routeNotification(reqMap, organization != null ? organization.getId().toString() : "LMS");
            } catch (Exception e) {
                  log.error("Failed to send welcome email via REST for student {}: {}", student.getEmail(), e.getMessage());
            }

            return dto;
      }

      public Page<StudentResponseDTO> getAllStudents(Pageable pageable) {
            return studentRepository.findAll(pageable)
                    .map(studentMapper::toDTO);
      }

      public void deleteStudent(Long studentId) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));
            studentRepository.delete(student);
      }

//public BulkRegisterResult saveProfiles(List<StudentRegisterDTO> profiles, String adminUserId) {
//      List<Student> studentsToSave = new ArrayList<>();
//      List<SuccessItem> successEmails = new ArrayList<>();
//      List<FailedItem> failedEmails = new ArrayList<>();
//      List<StudentDto> studentDetails = new ArrayList<>();
//
//      Organization organization = null;
//
//      for (StudentRegisterDTO dto : profiles) {
//            if (studentRepository.existsByEmail(dto.getEmail())) {
//                  failedEmails.add(new FailedItem(dto, "Email already exists"));
//            } else if (studentRepository.existsByPhoneNumber(dto.getPhoneNumber())) {
//                  failedEmails.add(new FailedItem(dto, "Mobile number already exists"));
//            } else {
//                  Student student = studentMapper.map(dto);
//
//                  // encode password
//                  String encodedPassword = passwordEncoder.encode(student.getPassword());
//                  student.setPassword(encodedPassword);
//                  student.setDeleted(false);
//
//                  // fetch organization once
//                  if (organization == null) {
//                        organization = adminRepository.findOrganizationByAdminId(adminUserId);
//                  }
//                  student.setOrganization(organization);
//                  student.setCreatedByAdminId(adminUserId);
//
//                  studentsToSave.add(student);
//
//                  // prepare StudentDto before save
//                  studentDetails.add(new StudentDto(
//                          student.getName(),
//                          student.getEmail(),
//                          student.getPhoneNumber(),
//                          student.getCreatedByAdminId(),
//                          student.getPassword(), // encoded password
//                          student.getOrganization() != null ? student.getOrganization().getId().toString() : null
//                  ));
//
//                  successEmails.add(new SuccessItem(student.getEmail()));
//            }
//      }
//
//      if (!studentDetails.isEmpty()) {
//            try {
//                  log.info("Calling user service before DB save...");
//                  userServiceClient.bulkCreateUsers(studentDetails);
//                  log.info("User service call successful. Now saving in repository...");
//            } catch (Exception e) {
//            log.error("User service call failed, skipping DB save.", e);
//
//            // Mark all students as failed with reason from user-service
//            for (StudentDto dto : studentDetails) {
//                  failedEmails.add(new FailedItem(
//                          new StudentRegisterDTO(dto.getName(), dto.getEmail(), dto.getMobile(), dto.getPassword()),
//                          "Email already exists in user-service"
//                  ));
//            }
//
//            // Clear success list since user-service rejected
//            successEmails.clear();
//
//            return new BulkRegisterResult(successEmails, failedEmails, Collections.emptyList());
//         }
//      }
//
//      // save in DB only after user service call
//      List<Student> savedStudents = studentRepository.saveAll(studentsToSave);
//
//      return new BulkRegisterResult(successEmails, failedEmails, studentDetails);
//}

public BulkRegisterResult saveProfiles(List<StudentRegisterDTO> profiles, String adminUserId) {
      List<Student> studentsToSave = new ArrayList<>();
      List<SuccessItem> successEmails = new ArrayList<>();
      List<FailedItem> failedEmails = new ArrayList<>();
      List<StudentDto> studentDetails = new ArrayList<>();

      Organization organization = null;

      for (StudentRegisterDTO dto : profiles) {
            if (studentRepository.existsByEmail(dto.getEmail())) {
                  failedEmails.add(new FailedItem(dto, "Email already exists in LMS DB"));
                  continue;
            }
            if (studentRepository.existsByPhoneNumber(dto.getPhoneNumber())) {
                  failedEmails.add(new FailedItem(dto, "Mobile number already exists in LMS DB"));
                  continue;
            }

            Student student = studentMapper.map(dto);

            // encode password
            String encodedPassword = passwordEncoder.encode(student.getPassword());
            student.setPassword(encodedPassword);
            student.setDeleted(false);

            // fetch organization once
            if (organization == null) {
                  organization = adminRepository.findOrganizationByAdminId(adminUserId);
            }
            student.setOrganization(organization);
            student.setCreatedByAdminId(adminUserId);

            String learningModeValue = student.getLearningMode() != null
                    ? student.getLearningMode().name()
                    : "ONLINE";
            StudentDto studentDto = new StudentDto(
                    student.getName(),
                    student.getEmail(),
                    student.getPhoneNumber(),
                    student.getCreatedByAdminId(),
                    student.getPassword(), // encoded password
                    student.getOrganization() != null ? student.getOrganization().getId().toString() : null,
                    student.isActive(),
                    false,
                    null,
                    learningModeValue
            );

            try {
                  // Call user-service for each student
                  log.info("Calling user service for email {}", student.getEmail());
                  List<StudentDto> createdUsers = userServiceClient.bulkCreateUsers(Collections.singletonList(studentDto)).getBody();
                  if (createdUsers == null || createdUsers.isEmpty() || createdUsers.get(0).getId() == null) {
                        throw new RuntimeException("User service did not return generated ID for bulk register");
                  }

                  student.setId(createdUsers.get(0).getId());
                  studentDto.setId(createdUsers.get(0).getId());

                  // If successful, add to save list
                  studentsToSave.add(student);
                  studentDetails.add(studentDto);
                  successEmails.add(new SuccessItem(student.getEmail()));

                  try {
                        java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
                        reqMap.put("email", student.getEmail());
                        reqMap.put("name", student.getName());
                        reqMap.put("userId", student.getId());
                        reqMap.put("userType", "STUDENT");
                        reqMap.put("notificationType", "STUDENT_REGISTERED");
                        reqMap.put("channelType", "EMAIL");
                        reqMap.put("orgName", organization != null ? organization.getName() : null);
                        reqMap.put("password", dto.getPassword());
                        
                        log.info("Sending bulk student registration welcome email via REST to notification-service: {}", student.getEmail());
                        notificationClient.routeNotification(reqMap, organization != null ? organization.getId().toString() : "LMS");
                  } catch (Exception restEx) {
                        log.error("Failed to send welcome email via REST for bulk student {}: {}", student.getEmail(), restEx.getMessage());
                  }
            } catch (Exception e) {
                  log.warn("User service rejected email {} -> {}", student.getEmail(), e.getMessage());
                  failedEmails.add(new FailedItem(dto, "Email already exists in user-service"));
            }
      }

      // save only valid students
      if (!studentsToSave.isEmpty()) {
            studentRepository.saveAll(studentsToSave);
      }

      return new BulkRegisterResult(successEmails, failedEmails, studentDetails);
}

public StudentDto saveProfileForCourse(StudentRegisterDTO request, String courseId, String adminUserId) {
      Student student = studentMapper.map(request);
      Organization organization = adminRepository.findOrganizationByAdminId(adminUserId);
      student.setOrganization(organization);
      student.setCreatedByAdminId(adminUserId);
      student.setRestricted(true);
      student.setAllowedCourseId(courseId);
      String encodedPassword = passwordEncoder.encode(student.getPassword());
      student.setPassword(encodedPassword);
      student.setDeleted(false);
      if (studentRepository.existsByEmail(student.getEmail())) {
            throw new EmailAlreadyExistsException(
                    String.format("Email already exists: %s", student.getEmail())
            );
      }

      if (studentRepository.existsByPhoneNumber(student.getPhoneNumber())) {
            throw new PhoneNumberAlreadyExistsException(
                    String.format("Phone number already exists: %s", student.getPhoneNumber())
            );
      }

      // Prepare DTO for user-service
      String learningModeValue = student.getLearningMode() != null
              ? student.getLearningMode().name()
              : "ONLINE";
      StudentDto dto = new StudentDto(
              student.getName(),
              student.getEmail(),
              student.getPhoneNumber(),
              student.getCreatedByAdminId(),
              student.getPassword(),
              student.getOrganization() != null ? student.getOrganization().getId().toString() : null,
              student.isActive(),
              true,
              courseId,
              learningModeValue
      );

      StudentDto createdUser;
      try {
            createdUser = userServiceClient.createUsers(dto).getBody();
            if (createdUser == null || createdUser.getId() == null) {
                  throw new RuntimeException("User service did not return generated ID");
            }
      } catch (Exception e) {
            log.error("User service failed: {}", e.getMessage());
            throw new RuntimeException("User creation failed in user-service: " + e.getMessage());
      }

      student.setId(createdUser.getId());
      Student saved = studentRepository.save(student);

      dto.setId(saved.getId());

      try {
            java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
            reqMap.put("email", student.getEmail());
            reqMap.put("name", student.getName());
            reqMap.put("userId", student.getId());
            reqMap.put("userType", "STUDENT");
            reqMap.put("notificationType", "STUDENT_REGISTERED");
            reqMap.put("channelType", "EMAIL");
            reqMap.put("orgName", organization != null ? organization.getName() : null);
            reqMap.put("password", request.getPassword());
            
            log.info("Sending student registration welcome email for course via REST to notification-service: {}", student.getEmail());
            notificationClient.routeNotification(reqMap, organization != null ? organization.getId().toString() : "LMS");
      } catch (Exception e) {
            log.error("Failed to send welcome email via REST for student course {}: {}", student.getEmail(), e.getMessage());
      }

      return dto;
}

public BulkRegisterResult saveProfilesForCourse(List<StudentRegisterDTO> profiles, String courseId, String adminUserId) {
      List<Student> studentsToSave = new ArrayList<>();
      List<SuccessItem> successEmails = new ArrayList<>();
      List<FailedItem> failedEmails = new ArrayList<>();
      List<StudentDto> studentDetails = new ArrayList<>();

      Organization organization = null;

      for (StudentRegisterDTO dto : profiles) {
            if (studentRepository.existsByEmail(dto.getEmail())) {
                  failedEmails.add(new FailedItem(dto, "Email already exists in LMS DB"));
                  continue;
            }
            if (studentRepository.existsByPhoneNumber(dto.getPhoneNumber())) {
                  failedEmails.add(new FailedItem(dto, "Mobile number already exists in LMS DB"));
                  continue;
            }

            Student student = studentMapper.map(dto);
            student.setRestricted(true);
            student.setAllowedCourseId(courseId);

            // encode password
            String encodedPassword = passwordEncoder.encode(student.getPassword());
            student.setPassword(encodedPassword);
            student.setDeleted(false);

            // fetch organization once
            if (organization == null) {
                  organization = adminRepository.findOrganizationByAdminId(adminUserId);
            }
            student.setOrganization(organization);
            student.setCreatedByAdminId(adminUserId);

            String learningModeValue = student.getLearningMode() != null
                    ? student.getLearningMode().name()
                    : "ONLINE";
            StudentDto studentDto = new StudentDto(
                    student.getName(),
                    student.getEmail(),
                    student.getPhoneNumber(),
                    student.getCreatedByAdminId(),
                    student.getPassword(),
                    student.getOrganization() != null ? student.getOrganization().getId().toString() : null,
                    student.isActive(),
                    true,
                    courseId,
                    learningModeValue
            );

            try {
                  log.info("Calling user service for email {}", student.getEmail());
                  List<StudentDto> createdUsers = userServiceClient.bulkCreateUsers(Collections.singletonList(studentDto)).getBody();
                  if (createdUsers == null || createdUsers.isEmpty() || createdUsers.get(0).getId() == null) {
                        throw new RuntimeException("User service did not return generated ID for bulk register");
                  }

                  student.setId(createdUsers.get(0).getId());
                  studentDto.setId(createdUsers.get(0).getId());

                  studentsToSave.add(student);
                  studentDetails.add(studentDto);
                  successEmails.add(new SuccessItem(student.getEmail()));

                  try {
                        java.util.Map<String, Object> reqMap = new java.util.HashMap<>();
                        reqMap.put("email", student.getEmail());
                        reqMap.put("name", student.getName());
                        reqMap.put("userId", student.getId());
                        reqMap.put("userType", "STUDENT");
                        reqMap.put("notificationType", "STUDENT_REGISTERED");
                        reqMap.put("channelType", "EMAIL");
                        reqMap.put("orgName", organization != null ? organization.getName() : null);
                        reqMap.put("password", dto.getPassword());
                        
                        log.info("Sending bulk student course registration welcome email via REST to notification-service: {}", student.getEmail());
                        notificationClient.routeNotification(reqMap, organization != null ? organization.getId().toString() : "LMS");
                  } catch (Exception restEx) {
                        log.error("Failed to send welcome email via REST for bulk student course {}: {}", student.getEmail(), restEx.getMessage());
                  }
            } catch (Exception e) {
                  log.warn("User service rejected email {} -> {}", student.getEmail(), e.getMessage());
                  failedEmails.add(new FailedItem(dto, "Email already exists in user-service"));
            }
      }

      if (!studentsToSave.isEmpty()) {
            studentRepository.saveAll(studentsToSave);
      }

      return new BulkRegisterResult(successEmails, failedEmails, studentDetails);
}

}
