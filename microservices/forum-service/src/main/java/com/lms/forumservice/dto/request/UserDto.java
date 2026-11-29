package com.lms.forumservice.dto.request;

import lombok.Data;

@Data
public class UserDto {
    private Long id;
    private String name;
    private String profilePictureUrl;
}
