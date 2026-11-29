package com.lms.contentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FileRequestDTO {
    private String contentId;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String fileUrl;
}
