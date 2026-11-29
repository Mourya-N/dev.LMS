package com.lms.resumebuilderservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private String title;

    private String templateId;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String personalDetails;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String workExperience;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String education;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String projects;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String skills;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String certifications;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String languages;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String customSections;

    private String accentColor;

    private String fontFamily;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
