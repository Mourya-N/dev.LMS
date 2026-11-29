package com.lms.codinglabs.modules.submission.entity;

import com.lms.codinglabs.modules.lab.entity.Lab;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.shared.entity.BaseEntity;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.Verdict;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "submissions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Submission extends BaseEntity {

    /** The user who made this submission (keycloak / auth userId). */
    @Column(nullable = false)
    private String userId;

    /** Display name stored at submission time. */
    private String studentName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    /** Nullable — only set when submitted inside a lab. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_id")
    private Lab lab;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Language language;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Verdict verdict = Verdict.PENDING;

    @Builder.Default
    private Integer score = 0;

    private Integer runtimeMs;
    private Integer memoryKb;

    /** True when this submission was made through a lab. */
    @Builder.Default
    private Boolean isLabSubmission = false;

    /** True when the frontend detected a paste event and sent this flag. */
    @Builder.Default
    private Boolean pasteDetected = false;

    /** Compiler / runtime error output from Judge0. */
    @Column(columnDefinition = "TEXT")
    private String errorOutput;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    @Builder.Default
    private List<TestCaseResult> testCaseResults = new ArrayList<>();
}
