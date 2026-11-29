package com.lms.adminservice.service;

import com.lms.adminservice.dto.BulkRegisterResult;
import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.dto.StudentInfo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import com.lms.adminservice.dto.response.StudentDto;
import com.lms.adminservice.dto.ChangePasswordRequest;


import java.util.List;


public interface OrgAdminStudentService {


     // void registerStudent(StudentRegisterDTO dto,String adminUserId);
      StudentDto registerStudent(StudentRegisterDTO dto,String adminUserId);
      BulkRegisterResult bulkRegister(List<StudentRegisterDTO> students,String adminUserId);
      StudentDto registerStudentForCourse(StudentRegisterDTO dto, String courseId, String adminUserId);
      BulkRegisterResult bulkRegisterForCourse(List<StudentRegisterDTO> students, String courseId, String adminUserId);

      Page<StudentInfo> searchStudents(String query, String adminUserId, Pageable pageable);

      void softDeleteStudentById(Long studentId);
    List<StudentDto> getAllStudents();               // for SUPER_ADMIN
    List<StudentDto> getAllStudentsByAdminId(String adminId); // for ORG_ADMIN
     void changePassword(String email, ChangePasswordRequest request);
    List<StudentDto> getAllStudentsByOrganization(String organizationId);

    StudentDto activateStudent(Long studentId);
    StudentDto deactivateStudent(Long studentId);
}

