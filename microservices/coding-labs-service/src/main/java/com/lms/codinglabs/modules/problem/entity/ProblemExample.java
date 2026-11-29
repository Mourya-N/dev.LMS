package com.lms.codinglabs.modules.problem.entity;

import com.lms.codinglabs.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "problem_examples")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProblemExample extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String input;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String output;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Builder.Default
    private Integer orderIndex = 0;
}
