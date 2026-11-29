package com.lms.userservice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

// FIX: removed redundant @Setter, @Getter, @RequiredArgsConstructor — @Data already includes them
@Data
public class StudentDTO {

    private Long id;

    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    private String email;

    @NotBlank(message = "Mobile number is required")
    @Pattern(
            regexp = "^\\+91[6-9]\\d{9}$",
            message = "Mobile number must start with +91 followed by a 10-digit number starting with 6-9"
    )
    private String mobile;

    // NOTE: never return password in a DTO — remove this field
    // if this DTO is used for responses. Only keep if strictly needed for input.
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    private String createdByAdminId;
    private String organizationId;
    private boolean restricted;
    private String allowedCourseId;

    /**
     * Learning mode for this student: ONLINE (sequential video/assignment locks)
     * or OFFLINE (everything unlocked, no completion prerequisite).
     */
    private String learningMode;


//    // Instead of JPA entity
//
//    public OrganizationDTO getOrganization() {
//        return organization;
//    }
}
