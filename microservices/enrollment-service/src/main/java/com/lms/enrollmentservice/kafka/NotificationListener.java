//package com.lms.enrollmentservice.kafka;
//
//
//import com.lms.enrollmentservice.dto.PaymentEvent;
//import com.lms.enrollmentservice.model.Enrollment;
//import com.lms.enrollmentservice.repository.EnrollmentRepository;
//
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.kafka.annotation.KafkaListener;
//import org.springframework.stereotype.Component;
//import org.springframework.stereotype.Service;
//
//import java.time.LocalDate;
//
//@Service
//@Slf4j
//public class NotificationListener {
//@Autowired
//private  EnrollmentRepository repository;
//
//    @KafkaListener(topics = "payment_success", groupId = "lms")
//    public Enrollment handlePaymentSuccess(PaymentEvent event) {
//        log.info("✅ Received payment success event: userId={}, courseId={}", event.getUserId(), event.getCourseId());
//        log.info("✅ Received event: {}", event);
//        Enrollment enrollment = Enrollment.builder()
//                .userId(event.getUserId())
//                .courseId(event.getCourseId())
//                .dateEnrolled(LocalDate.now())
//                .status(Enrollment.Status.PENDING)
//                .paymentStatus("PAID")
//                .build();
//
//        repository.save(enrollment);
//        return enrollment;
//        // Optional: create enrollment record here
//    }
//    @KafkaListener(topics = "payment_failure", groupId = "lms")
//    public Enrollment handlePaymentFailure(PaymentEvent event) {
//        log.info("✅ Received payment failure event: userId={}, courseId={}", event.getUserId(), event.getCourseId());
//        Enrollment enrollment = Enrollment.builder()
//                .userId(event.getUserId())
//                .courseId(event.getCourseId())
//                .dateEnrolled(LocalDate.now())
//                .status(Enrollment.Status.PENDING)
//                .paymentStatus("FAILED")
//                .build();
//
//        repository.save(enrollment);
//        return enrollment;
//             // Optional: create enrollment record here
//    }
//}
//
