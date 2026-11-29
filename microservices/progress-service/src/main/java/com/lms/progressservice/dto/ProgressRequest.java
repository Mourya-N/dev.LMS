package com.lms.progressservice.dto;

import jakarta.persistence.ElementCollection;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProgressRequest {
    private Long userId;
    private String courseId;
    private String contentId;
//    private Double completionPercentage;

}
