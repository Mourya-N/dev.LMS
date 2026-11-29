package com.lms.storageservice.dto;

import lombok.Data;

@Data
public class CloudinaryUploadCompleteDTO {
    private String fileName;
    private String publicId;
    private String secureUrl;
    private String mediaType;
    private String courseId;
    private Long fileSize;
    private String courseTag;
    private String subjectTag;
    private String topicTag;
}
