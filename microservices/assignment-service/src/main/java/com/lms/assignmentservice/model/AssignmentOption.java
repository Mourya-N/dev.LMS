package com.lms.assignmentservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "assignment_options")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private AssignmentQuestion question;

    @Column(columnDefinition = "TEXT")
    private String optionText;

    @Column(name = "is_correct")
    private boolean correct;
}
