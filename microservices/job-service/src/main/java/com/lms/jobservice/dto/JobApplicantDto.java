package com.lms.jobservice.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class JobApplicantDto {
    private String id;
    private String jobId;
    private String studentId;
    private String name;
    private String initials;
    private String email;
    private String phone;
    private String linkedin;
    private LocalDate appliedDate;
    private List<String> skills;
    private String status;
    private String note;
    private String resumeUrl;
}
