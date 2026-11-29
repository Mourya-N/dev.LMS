package com.lms.userservice.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserCompetitiveExam {
    private String name;

    @Column(name = "exam_rank")
    private String rank;

    private String score;
    private String year;
}
