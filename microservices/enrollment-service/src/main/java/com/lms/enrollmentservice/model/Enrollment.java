package com.lms.enrollmentservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

    @Entity
    @Table(name = "enrollments")
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public class Enrollment {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "user_id", nullable = false)
        private Long userId;

        @Column(name = "course_id", nullable = false,length = 50)
        private String courseId;

        @Column(name = "enrolled_date")
        private LocalDate dateEnrolled;

        @Enumerated(EnumType.STRING)
        private Status status;

        @Column(name = "payment_status")
        private String paymentStatus; // PAID, FREE

        public enum Status {
            APPROVED,
            PENDING,
            DROPPED
        }
    }


