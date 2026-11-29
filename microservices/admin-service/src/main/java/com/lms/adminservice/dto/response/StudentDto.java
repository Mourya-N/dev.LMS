package com.lms.adminservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import com.lms.adminservice.dto.OrganizationDTO;
import com.lms.adminservice.model.Organization;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class StudentDto {
      private Long id;
      private String name;
      private String email;
      private String mobile;
      private String createdByAdminId;
      private String password;
      private String organizationId;
      private boolean isActive;
      private boolean restricted;
      private String allowedCourseId;
      private String learningMode;

      public StudentDto(String name, String email, String mobile, String createdByAdminId, String password, String organizationId, boolean isActive) {
            this.name = name;
            this.email = email;
            this.mobile = mobile;
            this.createdByAdminId = createdByAdminId;
            this.password = password;
            this.organizationId = organizationId;
            this.isActive = isActive;
            this.learningMode = "ONLINE";
      }

      public StudentDto(String name, String email, String mobile, String createdByAdminId, String password, String organizationId, boolean isActive, boolean restricted, String allowedCourseId) {
            this.name = name;
            this.email = email;
            this.mobile = mobile;
            this.createdByAdminId = createdByAdminId;
            this.password = password;
            this.organizationId = organizationId;
            this.isActive = isActive;
            this.restricted = restricted;
            this.allowedCourseId = allowedCourseId;
            this.learningMode = "ONLINE";
      }

      public StudentDto(String name, String email, String mobile, String createdByAdminId, String password, String organizationId, boolean isActive, boolean restricted, String allowedCourseId, String learningMode) {
            this.name = name;
            this.email = email;
            this.mobile = mobile;
            this.createdByAdminId = createdByAdminId;
            this.password = password;
            this.organizationId = organizationId;
            this.isActive = isActive;
            this.restricted = restricted;
            this.allowedCourseId = allowedCourseId;
            this.learningMode = learningMode != null ? learningMode : "ONLINE";
      }

      public StudentDto(Long id, String name, String email, String mobile, String createdByAdminId, String password, String organizationId, boolean isActive, boolean restricted, String allowedCourseId) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.mobile = mobile;
            this.createdByAdminId = createdByAdminId;
            this.password = password;
            this.organizationId = organizationId;
            this.isActive = isActive;
            this.restricted = restricted;
            this.allowedCourseId = allowedCourseId;
            this.learningMode = "ONLINE";
      }
}

