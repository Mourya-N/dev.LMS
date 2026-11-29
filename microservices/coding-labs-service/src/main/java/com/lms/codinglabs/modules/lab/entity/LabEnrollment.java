package com.lms.codinglabs.modules.lab.entity;

import com.lms.codinglabs.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "lab_enrollments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabEnrollment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_id", nullable = false)
    private Lab lab;

    @Column(nullable = false)
    private String userId;

    private String batchId;

    @Builder.Default
    private Integer problemsCompleted = 0;

    @Builder.Default
    private Integer totalScore = 0;
}
