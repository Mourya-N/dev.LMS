package com.lms.examservice.model;

import com.lms.examservice.enums.ExamResultStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exam_results", uniqueConstraints = @UniqueConstraint(columnNames = {"exam_id", "user_id"}))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam examId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Double score;

    private Double percentage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExamResultStatus status;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    @Column(name = "xp_earned")
    @Builder.Default
    private Integer xpEarned = 0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
