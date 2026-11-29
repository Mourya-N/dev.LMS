package com.lms.enrollmentservice.service;

import com.lms.enrollmentservice.dto.EnrollmentResponseDTO;
import com.lms.enrollmentservice.model.Enrollment;

import java.util.List;
import java.util.Optional;

public interface EnrollmentService {

    Enrollment enrollUser(Long userId, String courseId);

    List<Enrollment> getUserEnrollments(Long userId);

    List<EnrollmentResponseDTO> getUserEnrollmentsWithDetails(Long userId);

    List<Enrollment> getCourseEnrollments(String courseId);

    String dropEnrollment(Long userId, String courseId);

    Optional<Enrollment> getEnrollment(Long id);

    Boolean userEnrolled(Long userId, String courseId);

    void deleteEnrollmentsByCourseId(String courseId);
}