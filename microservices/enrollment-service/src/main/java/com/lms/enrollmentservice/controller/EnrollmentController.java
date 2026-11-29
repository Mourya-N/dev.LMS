package com.lms.enrollmentservice.controller;

import com.lms.enrollmentservice.dto.PaymentEvent;
import com.lms.enrollmentservice.dto.EnrollmentResponseDTO;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    @Autowired
    private EnrollmentService service;
//    @Autowired
//    private NotificationListener notificationListener;

    @PostMapping("/enroll")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<Enrollment> enroll(@RequestParam Long userId, @RequestParam String courseId) {
        return ResponseEntity.ok(service.enrollUser(userId, courseId));
    }
    @GetMapping("/{id}")
    public ResponseEntity<Optional<Enrollment>> getEnrollment(@PathVariable Long id) {
      //  Enrollment enrollment = service.getEnrollment(id);
        return ResponseEntity.ok(service.getEnrollment(id));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN','USER')")
    public ResponseEntity<List<EnrollmentResponseDTO>> getUserEnrollments(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getUserEnrollmentsWithDetails(userId));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<Enrollment>> getCourseEnrollments(@PathVariable String courseId) {
        return ResponseEntity.ok(service.getCourseEnrollments(courseId));
    }

    @DeleteMapping("/drop")
    public ResponseEntity<String> dropEnrollment(@RequestParam Long userId, @RequestParam String courseId) {
        return ResponseEntity.ok(service.dropEnrollment(userId, courseId));
    }

    @DeleteMapping("/course/{courseId}")
    public ResponseEntity<Void> deleteCourseEnrollments(@PathVariable String courseId) {
        service.deleteEnrollmentsByCourseId(courseId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/test")
    public String home(){
        return "home method executing";
    }

    @GetMapping("/check-enrollment")
    public Boolean isEnrolled(@RequestParam Long userId,
                                  @RequestParam String courseId) {
        return service.userEnrolled( userId, courseId);
    }

}

