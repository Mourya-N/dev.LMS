package com.lms.examservice.model;

import com.lms.examservice.enums.ExamMode;
import com.lms.examservice.enums.ExamType;
import com.lms.examservice.enums.ExamVisibility;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "exams")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Enumerated(EnumType.STRING)
    private ExamType type; // MCQ, CODING, MIXED, LONG_ANSWER

    @Enumerated(EnumType.STRING)
    @Column(name = "exam_mode")
    private ExamMode examMode; // SCHEDULED, ON_DEMAND

    @Enumerated(EnumType.STRING)
    private ExamVisibility visibility; // PUBLIC, ASSIGNED

    @Column(name = "total_marks")
    private Integer totalMarks;

    @Builder.Default
    private Integer xp = 100;

    @Column(name = "passing_percentage")
    private Double passingPercentage;

    @Column(name = "allow_tab_switching")
    private boolean allowTabSwitching;

    @Builder.Default
    @Column(name = "tab_switch_limit")
    private Integer tabSwitchLimit = 3;

    @Column(name = "proctoring_enabled")
    private boolean proctoringEnabled;

    @Builder.Default
    @Column(name = "show_reports_to_student")
    private boolean showReportsToStudent = false;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "due_date_time")
    private LocalDateTime dueDateTime;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "max_attempts")
    private Integer maxAttempts;

    @Column(name = "allow_reattempt")
    private boolean allowReattempt;

    @Column(name = "created_by", nullable = false, length = 36)
    private String createdBy;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Column(name = "is_paid")
    private  boolean paid;

    @Column(name = "course_id",nullable = true)
    private  String courseId;

    @Column(name = "organization_id", length = 36)
    private String organizationId;


    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ExamQuestion> examQuestions;

    @PrePersist
    protected void onCreate() {
        this.createdAt = this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
