package com.lms.enrollmentservice.service;

import com.lms.enrollmentservice.client.CourseClient;
import com.lms.enrollmentservice.dto.CourseDto;
import com.lms.enrollmentservice.dto.EnrollmentResponseDTO;
import com.lms.enrollmentservice.exception.EnrollmentException;
import com.lms.enrollmentservice.client.PaymentClient;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.repository.EnrollmentRepository;
import feign.FeignException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.common.errors.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.kafka.core.KafkaTemplate;
import com.lms.enrollmentservice.dto.NotificationEvent;
import com.lms.enrollmentservice.dto.PaymentDetailResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository repository;
    private final PaymentClient paymentClient;
    private final CourseClient courseClient;
    private final com.lms.enrollmentservice.client.UserClient userClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public Enrollment enrollUser(Long userId, String courseId) {
        try {
            log.info("entering in enrollment");
            CourseDto course = courseClient.getCourseById(courseId);
            if (course == null) {
                throw new EnrollmentException("course details not found");
            }

            Optional<Enrollment> existing = repository.findByUserIdAndCourseId(userId, course.getId());
            if (existing.isPresent()) {
                throw new EnrollmentException("User already enrolled.");
            }

            // Enforce registration restriction for free courses
            try {
                com.lms.enrollmentservice.dto.UserResponseDTO user = userClient.getUserById(userId);
                if (user != null && user.isRestricted()) {
                    if (course.getIsFree()) {
                        if (!courseId.equals(user.getAllowedCourseId())) {
                            throw new EnrollmentException("Restricted accounts cannot enroll in other free courses.");
                        }
                    }
                }
            } catch (EnrollmentException ex) {
                throw ex;
            } catch (Exception e) {
                log.error("Failed to check user restriction: {}", e.getMessage());
            }

            if (course.getIsFree()) {
                Enrollment enrollment = Enrollment.builder()
                        .userId(userId)
                        .courseId(courseId)
                        .dateEnrolled(LocalDate.now())
                        .status(Enrollment.Status.APPROVED)
                        .paymentStatus("FREE")
                        .build();

                repository.save(enrollment);
                sendEnrollmentNotification(userId, course, null);
                return enrollment;
            }

            log.info("payment check started");
            String isPaymentDone = paymentClient.verifyPayment(userId, course.getId());
            log.info("payment checked proper");

            if (isPaymentDone.equalsIgnoreCase("captured")) {
                Enrollment enrollment = Enrollment.builder()
                        .userId(userId)
                        .courseId(courseId)
                        .dateEnrolled(LocalDate.now())
                        .status(Enrollment.Status.APPROVED)
                        .paymentStatus("PAID")
                        .build();

                repository.save(enrollment);
                try {
                    PaymentDetailResponse payment = paymentClient.getLatestCapturedPayment(userId, courseId);
                    sendEnrollmentNotification(userId, course, payment);
                } catch (Exception e) {
                    log.error("Failed to fetch payment details for enrollment email: {}", e.getMessage());
                    sendEnrollmentNotification(userId, course, null);
                }
                return enrollment;

            } else if (isPaymentDone.equalsIgnoreCase("failed")) {
                Enrollment enrollment = Enrollment.builder()
                        .userId(userId)
                        .courseId(courseId)
                        .dateEnrolled(LocalDate.now())
                        .status(Enrollment.Status.PENDING)
                        .paymentStatus("FAILED")
                        .build();

                repository.save(enrollment);
                throw new EnrollmentException("Payment failed to enroll in this course. Please do payment once more");
            } else {
                throw new EnrollmentException("Payment required to enroll in this course.");
            }

        } catch (FeignException.BadRequest ex) {
            String errorMessage = ex.contentUTF8();
            log.error(errorMessage);
            throw new EnrollmentException(errorMessage);
        } catch (FeignException ex) {
            log.error("feign error");
            throw new EnrollmentException("Failed to fetch feign client data from: " + ex.getMessage());
        } catch (Exception ex) {
            log.error("internal server error");
            throw new EnrollmentException(ex.getMessage());
        }
    }

    @Override
    public List<Enrollment> getUserEnrollments(Long userId) {
        return repository.findByUserId(userId);
    }

    @Override
    public List<EnrollmentResponseDTO> getUserEnrollmentsWithDetails(Long userId) {
        List<Enrollment> enrollments = repository.findByUserId(userId);
        List<EnrollmentResponseDTO> responseList = new java.util.ArrayList<>();
        for (Enrollment e : enrollments) {
            CourseDto courseDetails = null;
            try {
                courseDetails = courseClient.getCourseById(e.getCourseId());
            } catch (Exception ex) {
                log.error("Failed to fetch course details for courseId: {} via Feign: {}", e.getCourseId(), ex.getMessage());
            }
            responseList.add(EnrollmentResponseDTO.builder()
                    .id(e.getId())
                    .userId(e.getUserId())
                    .courseId(e.getCourseId())
                    .dateEnrolled(e.getDateEnrolled())
                    .status(e.getStatus() != null ? e.getStatus().name() : null)
                    .paymentStatus(e.getPaymentStatus())
                    .courseDetails(courseDetails)
                    .build());
        }
        return responseList;
    }

    @Override
    public List<Enrollment> getCourseEnrollments(String courseId) {
        return repository.findByCourseId(courseId);
    }

    @Override
    public String dropEnrollment(Long userId, String courseId) {
        Enrollment enrollment = repository.findByUserIdAndCourseId(userId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
        enrollment.setStatus(Enrollment.Status.DROPPED);
        repository.save(enrollment);
        return "enrollment dropped successfully";
    }

    @Override
    public Optional<Enrollment> getEnrollment(Long id) {
        return repository.findById(id);
    }

    @Override
    public Boolean userEnrolled(Long userId, String courseId) {
        return repository.findByUserIdAndCourseId(userId, courseId).isPresent();
    }

    @Override
    @Transactional
    public void deleteEnrollmentsByCourseId(String courseId) {
        List<Enrollment> enrollments = repository.findByCourseId(courseId);
        repository.deleteAll(enrollments);
        log.info("Deleted all enrollments for courseId: {}", courseId);
    }

    private void sendEnrollmentNotification(Long userId, CourseDto course, PaymentDetailResponse payment) {
        try {
            com.lms.enrollmentservice.dto.UserResponseDTO user = userClient.getUserById(userId);
            if (user == null || user.getEmail() == null) {
                log.warn("Could not send enrollment notification: User email is null");
                return;
            }

            NotificationEvent.NotificationEventBuilder builder = NotificationEvent.builder()
                    .type(NotificationEvent.NotificationType.BOTH)
                    .eventType("COURSE_PURCHASED")
                    .recipientEmail(user.getEmail())
                    .recipientName(user.getName())
                    .courseId(course.getId())
                    .courseName(course.getTitle())
                    .organizationId(user.getAllowedCourseId() != null ? user.getAllowedCourseId() : "LMS");

            if (payment != null) {
                builder.amount(payment.getAmount())
                       .paymentId(payment.getRazorpayPaymentId())
                       .orderId(payment.getRazorpayOrderId())
                       .paymentMethod(payment.getPaymentMethod())
                       .paymentDate(payment.getCreatedAt() != null ? payment.getCreatedAt().toString() : java.time.LocalDate.now().toString());
            } else {
                builder.amount(0.0)
                       .paymentMethod("FREE")
                       .paymentDate(java.time.LocalDate.now().toString());
            }

            NotificationEvent event = builder.build();
            kafkaTemplate.send("lms-notifications", event);
            log.info("📤 Successfully sent course purchase Kafka notification event for student: {}", user.getEmail());
        } catch (Exception e) {
            log.error("💥 Failed to send enrollment notification event to Kafka: {}", e.getMessage(), e);
        }
    }
}