package com.lms.contentservice.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "files")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class File {

    @Id
    private String id;

    @Column(nullable = false)
    private String contentId;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private String fileType;

    @Column(nullable = false)
    private Long fileSize;

    // Instead of actual data, store path or URL
    private String fileUrl; // e.g., S3 or Cloudflare Stream

    @CreationTimestamp
    private LocalDateTime uploadedAt;
}
