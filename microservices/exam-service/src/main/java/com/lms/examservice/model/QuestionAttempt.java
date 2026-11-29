package com.lms.examservice.model;

import com.lms.examservice.enums.EvaluationStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "question_attempts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_attempt_id", nullable = false)
    private ExamAttempt examAttempt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(columnDefinition = "TEXT")
    private String answerText;

    private String selectedOptionId;

    @Column(columnDefinition = "TEXT")
    private String codeSubmission;

    private String language;

    @Column(columnDefinition = "TEXT")
    private String output;

    private Boolean isCorrect;

    private Double marksAwarded = 0.0;

    @Column(columnDefinition = "TEXT")
    private String aiFeedback;

    @Column
    private Boolean evaluatedByAi = false;

    // Optional
    @Enumerated(EnumType.STRING)
    private EvaluationStatus evaluationStatus; // Enum: PENDING, AI_EVALUATED, MANUAL_REVIEW

    private Double instructorMarks;

    private String instructorFeedback;

    private Boolean reviewedByInstructor = false;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
}
