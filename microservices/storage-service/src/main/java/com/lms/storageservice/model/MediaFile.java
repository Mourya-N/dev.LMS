
package com.lms.storageservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "media_files")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MediaFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fileName;

    private String cloudflareId;

    private String url;
    private String uploadUrl;

    private String mediaType; // IMAGE or VIDEO

    private String organizationId;

    private String courseId;

    private Long fileSize;

    @Column(name = "course_tag")
    private String courseTag;

    @Column(name = "subject_tag")
    private String subjectTag;

    @Column(name = "topic_tag")
    private String topicTag;

}

