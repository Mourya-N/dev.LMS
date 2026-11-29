package com.lms.contentservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "contents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Content {

    @Id
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "content_type", nullable = false)
    private ContentType contentType;

    @Column(name = "video_url", columnDefinition = "TEXT")
    private String videoUrl;

    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @Column
    private Integer duration;

    @Column(name = "sequence_number")
    private Integer sequenceNumber;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @Column(name = "organization_id")
    private String organizationId;

    @Column(name = "course_id")
    private String courseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id", referencedColumnName = "id", foreignKey = @ForeignKey(name = "fk_contents_section"))
    private Section sectionId;

    @Column(name = "is_global")
    private Boolean isGlobal = false;

    @Column(name = "is_published")
    private Boolean isPublished = false;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum ContentType {
        RECORDED, LIVE
    }
}
