package com.lms.adminservice.dto;


public interface StudentInfo {
    Long getId();
    String getName();
    String getEmail();
    String getPhoneNumber();
    boolean isActive();
    String getAllowedCourseId();
}
