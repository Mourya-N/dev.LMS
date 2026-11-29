package com.lms.codinglabs.modules.problem.entity;

import com.lms.codinglabs.shared.entity.BaseEntity;
import com.lms.codinglabs.shared.enums.*;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.*;

@Entity
@Table(name = "coding_problems")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Problem extends BaseEntity {

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Difficulty difficulty;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "problem_tags", joinColumns = @JoinColumn(name = "problem_id"))
    @Column(name = "tag")
    @Builder.Default
    private List<String> tags = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "problem_languages", joinColumns = @JoinColumn(name = "problem_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "language")
    @Builder.Default
    private List<Language> allowedLanguages = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "problem_constraints",
        joinColumns = @JoinColumn(name = "problem_id"))
    @Column(name = "constraint_text", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> constraints = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ProblemStatus status = ProblemStatus.DRAFT;

    @Builder.Default
    private Integer timeLimitMs = 2000;
    
    @Builder.Default
    private Integer memoryLimitMb = 256;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ScoringRule scoringRule = ScoringRule.FULL_PASS;

    @Builder.Default
    private Double acceptanceRate = 0.0;
    
    @Builder.Default
    private Integer totalSubmissions = 0;
    
    @Builder.Default
    private Integer totalAccepted = 0;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    @Builder.Default
    private Map<String, String> solutions = new HashMap<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    @Builder.Default
    private Map<String, String> boilerplates = new HashMap<>();

    @OneToMany(mappedBy = "problem", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<TestCase> testCases = new ArrayList<>();

    @OneToMany(mappedBy = "problem", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<ProblemExample> examples = new ArrayList<>();
}
