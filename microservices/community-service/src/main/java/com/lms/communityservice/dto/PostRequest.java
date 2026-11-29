package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PostRequest {
    private String content;
    private String fileUrl;
    private String fileType;
    private String fileName;
    private String linkUrl;
    private String linkTitle;
}
