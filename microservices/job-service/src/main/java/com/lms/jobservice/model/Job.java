package com.lms.jobservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {

    @Id
    @GeneratedValue(generator = "uuid2")
    @GenericGenerator(name = "uuid2", strategy = "uuid2")
    @Column(columnDefinition = "VARCHAR(36)")
    private String id;

    @Column(name = "admin_id", nullable = false)
    private String adminId;

    private String company;

    @Column(name = "company_initial")
    private String companyInitial;

    @Column(nullable = false)
    private String title;

    private String location;

    @Column(name = "location_type")
    private String locationType;

    @Column(name = "job_type")
    private String jobType;

    private String experience;

    @Column(name = "salary_min")
    private Double salaryMin;

    @Column(name = "salary_max")
    private Double salaryMax;

    private Double salary;

    @Column(columnDefinition = "TEXT")
    private String skills;

    private LocalDate deadline;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String responsibilities;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    private String status;

    @Column(name = "applicant_count")
    private Integer applicantCount;

    private Integer openings;

    private Boolean urgent;

    @Column(name = "company_size")
    private String companySize;

    private String industry;

    private String founded;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
