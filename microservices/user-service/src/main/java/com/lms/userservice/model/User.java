package com.lms.userservice.model;

import com.lms.userservice.enums.LearningMode;
import com.lms.userservice.enums.ProfileType;
import jakarta.persistence.*;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    @Pattern(
            regexp = "^\\+[1-9]\\d{6,14}$",
            message = "Mobile number must be in international format (e.g. +918970877220)"
    )
    @Column(unique = true, nullable = false)
    private String mobile;

   private String  createdByAdminId;
    private String organizationId;

    private boolean active = true;
    private boolean restricted = false;
    private String allowedCourseId;

    @Builder.Default
    private Integer xp = 0;

    @Column(name = "created_at", updatable = false)
    private java.time.LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private ProfileType profileType;

    @Enumerated(EnumType.STRING)
    @Column(name = "learning_mode", nullable = false)
    private LearningMode learningMode = LearningMode.ONLINE;

    private String bio;
    private String collegeName;

    @ElementCollection
    private List<String> skills;

    private String linkedinUrl;
    private String githubUrl;
    private String resumeUrl;
    private String profilePictureUrl;

    @ElementCollection
    private List<String> interests;

    // Fresher fields
    private Integer yearOfStudy;
    private Integer yearOfPassing;

    // Experienced fields
    private Integer totalExperienceInYears;
    private String currentCompany;
    private String currentJobTitle;
    private String previousCompany;
    private String previousJobTitle;

    // Detailed Profile Fields (Naukri style)
    private String gender;
    private String dateOfBirth;
    private String preferredJobType;
    private String preferredLocation;
    private String availabilityToWork;

    @ElementCollection
    @CollectionTable(name = "user_education", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserEducation> educationHistory;

    @ElementCollection
    @CollectionTable(name = "user_internships", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserInternship> internships;

    @ElementCollection
    @CollectionTable(name = "user_projects", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserProject> projects;

    @ElementCollection
    @CollectionTable(name = "user_languages", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserLanguage> languages;

    @ElementCollection
    @CollectionTable(name = "user_certifications", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserCertification> certifications;

    @ElementCollection
    @CollectionTable(name = "user_competitive_exams", joinColumns = @JoinColumn(name = "user_id"))
    private List<UserCompetitiveExam> competitiveExams;

    @Column(name = "reset_token")
    private String resetToken;

    @Column(name = "reset_token_expiry")
    private java.time.LocalDateTime resetTokenExpiry;

    @PrePersist
    protected void onCreate() {
        this.createdAt = java.time.LocalDateTime.now();
        if (this.xp == null) {
            this.xp = 0;
        }
    }
}
