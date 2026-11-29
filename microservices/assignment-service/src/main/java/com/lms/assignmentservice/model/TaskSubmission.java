package com.lms.assignmentservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "task_submissions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "task_id", nullable = false)
    private Long taskId;

    @Column(name = "student_id", nullable = false)
    private String studentId;

    @Column(name = "student_name")
    private String studentName;

    @Column(name = "student_email")
    private String studentEmail;

    @Column(columnDefinition = "TEXT")
    private String completedDescription;

    @Column(name = "file_path")
    private String filePath;

    @Column(name = "github_repo")
    private String githubRepo;

    @Column(name = "live_project_url")
    private String liveProjectUrl;

    @Column(name = "drive_link")
    private String driveLink;

    @Column(name = "allocated_marks")
    private Double allocatedMarks;

    @Column(name = "xp_earned")
    private Integer xpEarned = 0;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @PrePersist
    protected void onCreate() {
        this.submittedAt = LocalDateTime.now();
    }
}
