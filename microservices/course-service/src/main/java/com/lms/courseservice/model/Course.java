package com.lms.courseservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "courses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Course {

    @Id
    private String id;

    @Column(nullable = false)
    private String title;

    private String subtitle;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String language;

    private String category;

    @Column(name = "price")
    private double price;

    @ElementCollection
    @CollectionTable(name = "course_tags", joinColumns = @JoinColumn(name = "course_id"))
    @Column(name = "tag")
    private List<String> tags;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Column(name = "certificate_sample_url")
    private String certificateSampleUrl;

    @Column(name = "is_free")
    private Boolean isFree;

    @Enumerated(EnumType.STRING)
    private CourseVisibility visibility;

    @Column(name = "is_published")
    private Boolean isPublished;

    @Column(name = "is_deleted")
    private Boolean isDeleted;

    @Column(name = "organization_id")
    private String organizationId;

    @Column(name = "created_by_admin_id")
    private String createdByAdminId;

    @Column(name = "level")
    private String level;

    @Column(name = "duration")
    private String duration;

    @Column(name = "is_cloned")
    private Boolean isCloned = false;

    @Column(name = "original_course_id")
    private String originalCourseId;

    @Column(name = "cloned_at")
    private LocalDateTime clonedAt;

    @Column(name = "start_date")
    private LocalDate startDate;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
