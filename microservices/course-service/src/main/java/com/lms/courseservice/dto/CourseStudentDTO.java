package com.lms.courseservice.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseStudentDTO {

    private Long userId;
    private String name;
    private String email;
    private String mobile;
    private String learningMode;    // ONLINE | OFFLINE
    private String enrollmentStatus;
    private LocalDate enrolledDate;
}
