// src/main/java/com/lms/storageservice/model/LiveInput.java
package com.lms.storageservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "live_inputs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LiveInput {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long classId;            // your LMS class id
    private String uid;              // Cloudflare uid
    private String label;
    @Column(columnDefinition = "TEXT")
    private String webRtcIngestUrl;  // WHIP (publish) - secret
    @Column(columnDefinition = "TEXT")
    private String webRtcPlaybackUrl; // WHEP (playback) - returned to students
    private String status;           // CREATED / READY / STREAMING / STOPPED
    private String organizationId;
    private Instant scheduledAt;
    private Instant createdAt;
}
