package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FeedPostResponse {
    private Long id;
    private String content;
    private String createdById;
    private String createdByName;
    private String createdByInitials;
    private String avatarColor;
    private String department;
    private String semester;
    private String profilePictureUrl;
    private String role;
    private String organizationId;
    private Integer likesCount;
    private Integer commentsCount;
    private String fileUrl;
    private String fileType;
    private String fileName;
    private String linkUrl;
    private String linkTitle;
    private Boolean isPinned;
    private Boolean isLiked;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CommentResponse> comments;
}
