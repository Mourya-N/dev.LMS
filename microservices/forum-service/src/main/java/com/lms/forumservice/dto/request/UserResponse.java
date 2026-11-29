package com.lms.forumservice.dto.request;


import lombok.Data;

@Data
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String collegeName;
    private String profilePictureUrl;
}

