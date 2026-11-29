package com.lms.userservice.dto;

import com.lms.userservice.enums.ProfileType;
import com.lms.userservice.model.*;
import lombok.Data;

import java.util.List;

@Data
public class UpdateProfileRequest {
    private String name;
    private ProfileType profileType;

    // Common fields
    private String bio;
    private String collegeName;
    private List<String> skills;
    private String linkedinUrl;
    private String githubUrl;
    private String resumeUrl;
    private String profilePictureUrl;
    private List<String> interests;

    // Fresher-specific
    private Integer yearOfStudy;
    private Integer yearOfPassing;

    // Experienced-specific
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
