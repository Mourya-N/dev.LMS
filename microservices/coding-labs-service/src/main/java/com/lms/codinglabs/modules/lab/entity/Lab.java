package com.lms.codinglabs.modules.lab.entity;

import com.lms.codinglabs.shared.entity.BaseEntity;
import com.lms.codinglabs.shared.enums.LabStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "coding_labs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Lab extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String assignedBy;
    private String batchId;

    @Column(nullable = false)
    private LocalDateTime deadline;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private LabStatus status = LabStatus.UPCOMING;

    @OneToMany(mappedBy = "lab", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<LabProblem> labProblems = new ArrayList<>();

    @OneToMany(mappedBy = "lab", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<LabEnrollment> enrollments = new ArrayList<>();
}
