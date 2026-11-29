package com.lms.paymentservice.repository;

import com.lms.paymentservice.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByUserIdAndCourseId(Long userId, String courseId);
   //// Optional<Payment> findByUserIdAndCourseIdAndStatus(Long userId, String courseId, String status);
   Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
    Optional<Payment> findByUserIdAndExamId(Long userId, Long examId);
    List<Payment> findByStatus(String created);
    List<Payment> findByOrganizationId(String organizationId);
}
