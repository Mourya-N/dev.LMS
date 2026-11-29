package com.lms.codinglabs.modules.submission.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users", catalog = "user_service")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email;

    @Column(name = "organization_id")
    private String organizationId;
}
