package com.lms.interviewservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_qa")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewQA {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long sessionId;

    @Column(length = 2000)
    private String question;

    @Column(length = 4000)
    private String answer;

    @Column(length = 4000)
    private String feedback;

    private Integer score;

    private LocalDateTime createdAt;
}
