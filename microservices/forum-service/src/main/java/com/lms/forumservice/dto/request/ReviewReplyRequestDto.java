package com.lms.forumservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReviewReplyRequestDto {

    @NotBlank(message = "Reply is required")
    private String reply;
}
