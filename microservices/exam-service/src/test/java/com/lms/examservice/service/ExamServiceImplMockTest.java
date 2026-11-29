package com.lms.examservice.service;

import com.lms.examservice.client.EnrollmentClient;
import com.lms.examservice.client.PaymentClient;
import com.lms.examservice.enums.ExamVisibility;
import com.lms.examservice.exception.ResourceNotFoundException;
import com.lms.examservice.model.Exam;
import com.lms.examservice.repository.ExamRepository;
import com.lms.examservice.repository.QuestionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ExamServiceImplMockTest {

    @Mock
    private ExamRepository examRepository;
    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private EnrollmentClient enrollmentClient;
    @Mock
    private PaymentClient paymentClient;

    private ExamServiceImpl examService;

    @BeforeEach
    void setUp() {
        examService = new ExamServiceImpl(examRepository, questionRepository, enrollmentClient, paymentClient);
    }

    @Test
    void validateExamAccess_allowsPublicUnpaidExamWithoutExternalChecks() {
        Exam exam = Exam.builder()
                .id(1L)
                .visibility(ExamVisibility.PUBLIC)
                .paid(false)
                .build();
        when(examRepository.findById(1L)).thenReturn(Optional.of(exam));

        assertDoesNotThrow(() -> examService.validateExamAccess(1L, 99L));
        verify(enrollmentClient, never()).isEnrolled(org.mockito.ArgumentMatchers.anyLong(), org.mockito.ArgumentMatchers.anyString());
        verify(paymentClient, never()).isPaymentDone(org.mockito.ArgumentMatchers.anyLong(), org.mockito.ArgumentMatchers.anyLong());
    }

    @Test
    void validateExamAccess_rejectsWhenUserNotEnrolledForAssignedExam() {
        Exam exam = Exam.builder()
                .id(2L)
                .visibility(ExamVisibility.ASSIGNED)
                .paid(false)
                .courseId("course-1")
                .build();
        when(examRepository.findById(2L)).thenReturn(Optional.of(exam));
        when(enrollmentClient.isEnrolled(99L, "course-1")).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> examService.validateExamAccess(2L, 99L));
        verify(paymentClient, never()).isPaymentDone(org.mockito.ArgumentMatchers.anyLong(), org.mockito.ArgumentMatchers.anyLong());
    }

    @Test
    void validateExamAccess_rejectsWhenPaidExamNotPurchased() {
        Exam exam = Exam.builder()
                .id(3L)
                .visibility(ExamVisibility.ASSIGNED)
                .paid(true)
                .courseId("course-2")
                .build();
        when(examRepository.findById(3L)).thenReturn(Optional.of(exam));
        when(enrollmentClient.isEnrolled(99L, "course-2")).thenReturn(true);
        when(paymentClient.isPaymentDone(99L, 3L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> examService.validateExamAccess(3L, 99L));
    }

    @Test
    void getExamByCreatedBy_studentUser_filtersExamsByEnrollment() {
        // Setup security context using concrete Jwt and Authentication
        java.util.Map<String, Object> headers = new java.util.HashMap<>();
        headers.put("alg", "none");
        java.util.Map<String, Object> claims = new java.util.HashMap<>();
        claims.put("role", "USER");
        claims.put("userId", "99");
        org.springframework.security.oauth2.jwt.Jwt jwt = new org.springframework.security.oauth2.jwt.Jwt(
                "token",
                java.time.Instant.now(),
                java.time.Instant.now().plusSeconds(3600),
                headers,
                claims
        );
        org.springframework.security.core.Authentication auth = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(jwt, null, java.util.List.of());
        org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);

        Exam exam1 = Exam.builder().id(101L).title("Exam 1").courseId("course-1").organizationId("org-1").build();
        Exam exam2 = Exam.builder().id(102L).title("Exam 2").courseId("course-2").organizationId("org-1").build();
        Exam exam3 = Exam.builder().id(103L).title("Exam 3").courseId(null).organizationId("org-1").build();

        when(examRepository.findAllByOrganizationId("org-1")).thenReturn(java.util.List.of(exam1, exam2, exam3));

        com.lms.examservice.dto.EnrollmentResponseDTO enrollment = com.lms.examservice.dto.EnrollmentResponseDTO.builder()
                .courseId("course-1")
                .userId(99L)
                .build();
        when(enrollmentClient.getUserEnrollments(99L)).thenReturn(java.util.List.of(enrollment));

        java.util.List<com.lms.examservice.dto.ExamResponseDTO> results = examService.getExamByCreatedBy("org-1");

        org.junit.jupiter.api.Assertions.assertEquals(2, results.size());
        org.junit.jupiter.api.Assertions.assertTrue(results.stream().anyMatch(r -> r.getId().equals(101L)));
        org.junit.jupiter.api.Assertions.assertTrue(results.stream().anyMatch(r -> r.getId().equals(103L)));

        // Clear security context
        org.springframework.security.core.context.SecurityContextHolder.clearContext();
    }

    @Test
    void getExamByCreatedBy_adminUser_returnsAllExams() {
        // Setup security context using concrete Jwt and Authentication
        java.util.Map<String, Object> headers = new java.util.HashMap<>();
        headers.put("alg", "none");
        java.util.Map<String, Object> claims = new java.util.HashMap<>();
        claims.put("role", "ORG_ADMIN");
        org.springframework.security.oauth2.jwt.Jwt jwt = new org.springframework.security.oauth2.jwt.Jwt(
                "token",
                java.time.Instant.now(),
                java.time.Instant.now().plusSeconds(3600),
                headers,
                claims
        );
        org.springframework.security.core.Authentication auth = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(jwt, null, java.util.List.of());
        org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);

        Exam exam1 = Exam.builder().id(101L).title("Exam 1").courseId("course-1").organizationId("org-1").build();
        Exam exam2 = Exam.builder().id(102L).title("Exam 2").courseId("course-2").organizationId("org-1").build();

        when(examRepository.findAllByOrganizationId("org-1")).thenReturn(java.util.List.of(exam1, exam2));

        java.util.List<com.lms.examservice.dto.ExamResponseDTO> results = examService.getExamByCreatedBy("org-1");

        org.junit.jupiter.api.Assertions.assertEquals(2, results.size());
        verify(enrollmentClient, never()).getUserEnrollments(org.mockito.ArgumentMatchers.anyLong());

        // Clear security context
        org.springframework.security.core.context.SecurityContextHolder.clearContext();
    }
}
