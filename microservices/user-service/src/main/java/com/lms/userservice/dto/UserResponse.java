package com.lms.userservice.dto;

import com.lms.userservice.enums.ProfileType;
import com.lms.userservice.model.*;
import lombok.Data;
import java.util.List;

@Data
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private ProfileType profileType;
    private String collegeName;
    private String mobile;
    private String bio;
    private String linkedinUrl;
    private String githubUrl;
    private List<String> skills;
    private List<String> interests;
    private String resumeUrl;
    private String profilePictureUrl;
    private String organizationId;
    private boolean restricted;
    private String allowedCourseId;
    /** ONLINE or OFFLINE — determines access control rules in the student dashboard */
    private String learningMode;
    private Integer xp;
    private java.time.LocalDateTime createdAt;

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
    private List<UserEducation> educationHistory;
    private List<UserInternship> internships;
    private List<UserProject> projects;
    private List<UserLanguage> languages;
    private List<UserCertification> certifications;
    private List<UserCompetitiveExam> competitiveExams;
}
