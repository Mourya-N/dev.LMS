package com.lms.assignmentservice.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "assignment_questions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "content_id", nullable = false)
    private String contentId;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "key_answer", columnDefinition = "TEXT")
    private String keyAnswer;

    private String type; // MCQ, LONG_ANSWER, etc.

    private String difficulty;

    private Integer timer;

    private Double marks;

    @Column(name = "question_bank_id")
    private Long questionBankId;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AssignmentOption> options;

    @Column(name = "is_published")
    private boolean published;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
