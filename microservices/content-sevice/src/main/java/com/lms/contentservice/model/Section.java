package com.lms.contentservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "sections")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Section {

    @Id
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String courseId;

    @Column(nullable = false)
    private String organizationId;

    @Column(nullable = false)
    private Integer sequenceNumber; // for ordering

    @Column(nullable = false)
    private Boolean isFree = true;

    @ElementCollection
    @CollectionTable(name = "section_prerequisites", joinColumns = @JoinColumn(name = "section_id"))
    @Column(name = "prerequisite_section_id")
    private List<String> prerequisiteSectionIds;

    private Integer duration = 0; // in minutes, auto-calculated from lectures

    private Boolean isPublished = false;

    private Boolean isDeleted = false;

    @Column(name = "notes_url")
    private String notesUrl;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
