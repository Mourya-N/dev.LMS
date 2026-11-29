package com.lms.codinglabs.modules.problem.entity;

import com.lms.codinglabs.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "test_cases")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TestCase extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String input;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String expectedOutput;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isVisible = false;

    @Builder.Default
    private Integer scoreWeight = 1;

    @Builder.Default
    private Integer orderIndex = 0;
}
