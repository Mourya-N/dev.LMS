package com.lms.communityservice.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "community_announcements")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Announcement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "organization_id", nullable = false)
    private String organizationId;

    @Column(name = "posted_by")
    private String postedBy = "Admin";

    @Column(name = "is_pinned")
    private Boolean isPinned = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "pdf_url")
    private String pdfUrl;

    @Column(name = "target_audience")
    private String targetAudience;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (postedBy == null) postedBy = "Admin";
        if (isPinned == null) isPinned = false;
    }
}
