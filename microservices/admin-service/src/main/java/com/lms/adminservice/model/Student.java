package com.lms.adminservice.model;

import com.lms.adminservice.enums.LearningMode;
import com.lms.adminservice.validation.ValidPhoneNumber;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "students")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {

//    @Id
//    @GeneratedValue(generator = "UUID")
//    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
//    @Column(name = "id", updatable = false, nullable = false)
//    private Long id;

    @Id
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    @ValidPhoneNumber(message = "Invalid phone number")
    private String phoneNumber;

    @Column(nullable = false)
    private String password;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "is_deleted")
    private boolean isDeleted = false;

    @Column(name = "is_active")
    private boolean isActive = true;

    @Column(name="created_by_admin_id")
    private String createdByAdminId;

    @Column(name = "restricted")
    private boolean restricted = false;

    @Column(name = "allowed_course_id")
    private String allowedCourseId;

    @Enumerated(EnumType.STRING)
    @Column(name = "learning_mode", nullable = false)
    private LearningMode learningMode = LearningMode.ONLINE;

    // Need to fetch from student-service after it is live

}
