package com.lms.adminservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "organizations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Organization {

    @Id
    private String id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, unique = true)
    private String domain;

    @Enumerated(EnumType.STRING)
    @Column(name = "license_type", nullable = false)
    private Plan licenseType;

    @Column(name = "max_admins", nullable = false)
    private Integer maxAdmins;

    @Column(name = "max_students", nullable = false)
    private Integer maxStudents;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "logo_url", columnDefinition = "MEDIUMTEXT")
    private String logoUrl;

    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public enum Plan {
        FREE, PRO, ENTERPRISE
    }
}
