package com.lms.examservice.model;

import com.lms.examservice.enums.ExamAttemptStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "exam_attempts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @Column(name = "user_id", nullable = false, length = 36)
    private Long userId;

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt = LocalDateTime.now();

    private LocalDateTime submittedAt;

    private double score = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExamAttemptStatus status = ExamAttemptStatus.IN_PROGRESS;

    // Proctoring violation counters
    @Column(name = "tab_switch_count")
    private int tabSwitchCount = 0;

    @Column(name = "face_violation_count")
    private int faceViolationCount = 0;

    @Column(name = "voice_violation_count")
    private int voiceViolationCount = 0;

    @Column(name = "terminated")
    private boolean terminated = false;

    @Column(name = "termination_reason", length = 500)
    private String terminationReason;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "examAttempt", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<QuestionAttempt> questionAttempts;

    @OneToMany(mappedBy = "examAttempt", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ExamProctoringLog> proctoringLogs;
}
