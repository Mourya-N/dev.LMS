package com.lms.contentservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContentRequestDTO {

    @NotBlank
    private String courseId;

    @NotBlank
    private String sectionId;

    @NotBlank
    private String organizationId;

    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String contentType;  // e.g., "RECORDED" or "LIVE"

    private String videoUrl;     // Optional: for recorded content

    private String thumbnailUrl; // Optional: UI image

    private Integer duration;    // Optional: minutes

    private Integer sequenceNumber; // Optional: display ordering

    private LocalDateTime startTime;    // Optional: For LIVE content (ISO format)

    private LocalDateTime  endTime;      // Optional: For LIVE content (ISO format)

    private Boolean isPublished;

    private Boolean isGlobal;    // Optional: true if this is free/public content
}
