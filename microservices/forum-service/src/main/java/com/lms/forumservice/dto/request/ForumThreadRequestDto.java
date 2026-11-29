package com.lms.forumservice.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ForumThreadRequestDto {

    private Long id;
    private String title;
    private  Long createdById;
    private String content;
    private List<String> tagNames;


}
