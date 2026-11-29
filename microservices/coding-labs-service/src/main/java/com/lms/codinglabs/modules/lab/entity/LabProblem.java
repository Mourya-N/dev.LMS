package com.lms.codinglabs.modules.lab.entity;

import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "lab_problems")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LabProblem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_id", nullable = false)
    private Lab lab;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Builder.Default
    private Integer orderIndex = 0;
}
