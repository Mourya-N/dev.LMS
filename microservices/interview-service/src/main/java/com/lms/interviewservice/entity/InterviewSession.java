package com.lms.interviewservice.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "interview_sessions")
@Getter
@Setter
public class InterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String topic;

    @Column(nullable = false)
    private String status; // STARTED, COMPLETED, EVALUATED

    @Column(name = "evaluation_report", columnDefinition = "TEXT")
    private String evaluationReport;

    @Column(name = "coding_solution", columnDefinition = "TEXT")
    private String codingSolution;

    @Column(name = "coding_language")
    private String codingLanguage;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<InterviewQuestion> questions = new ArrayList<>();
}
