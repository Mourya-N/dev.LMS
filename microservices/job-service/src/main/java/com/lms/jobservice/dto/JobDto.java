package com.lms.jobservice.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class JobDto {
    private String id;
    private String adminId;
    private String company;
    private String companyInitial;
    private String title;
    private String location;
    private String locationType;
    private String jobType;
    private String experience;
    private Double salaryMin;
    private Double salaryMax;
    private Double salary;
    private List<String> skills;
    private LocalDate deadline;
    private String description;
    private String responsibilities;
    private String requirements;
    private String status;
    private Integer applicantCount;
    private Integer openings;
    private Boolean urgent;
    private String companySize;
    private String industry;
    private String founded;
    private List<JobApplicantDto> applicants;
    private List<String> savedBy;
}
