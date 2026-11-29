package com.lms.userservice.controller;

import com.lms.userservice.client.CourseClient;
import com.lms.userservice.client.EnrollmentClient;
import com.lms.userservice.client.PaymentClient;
import com.lms.userservice.dto.CourseDto;
import com.lms.userservice.dto.request.CourseEnrollRequest;
import com.lms.userservice.dto.request.EnrollmentDto;
import com.lms.userservice.exception.UserServiceException;
import com.lms.userservice.util.JwtUtil;
import feign.FeignException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
@RequiredArgsConstructor
@RequestMapping("api/users")
public class EnrollCourseController {

    private final JwtUtil jwtUtil;
    private final CourseClient courseClient;
    private final PaymentClient paymentClient;
    private final EnrollmentClient enrollmentClient;

    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody CourseEnrollRequest request) {
        return ResponseEntity.ok(request.toString());
    }

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody CourseEnrollRequest request,
                                         HttpServletRequest httpRequest) {
        try {
            // Extract JWT token
            String jwt = getJwtFromHeader(httpRequest);

            // Extract userId as Long directly - NO PARSING NEEDED!
            Long userId = jwtUtil.extractUserId(jwt);

            log.info("Creating order for userId: {} and courseId: {}", userId, request.getCourseId());

            // Fetch course details
            CourseDto course = courseClient.getCourseById(request.getCourseId());

            if (course == null) {
                throw new UserServiceException("Course not found with id: " + request.getCourseId());
            }

            // Enroll user
            ResponseEntity<EnrollmentDto> response = enrollmentClient.enroll(userId, course.getId());
            EnrollmentDto enrollment = response.getBody();

            if (enrollment == null) {
                throw new UserServiceException("Enrollment failed - no response from enrollment service");
            }

            log.info("Enrollment successful - courseId: {}, status: {}",
                    enrollment.getCourseId(), enrollment.getStatus());

            return ResponseEntity.ok(enrollment);

        } catch (FeignException.BadRequest ex) {
            String errorMessage = ex.contentUTF8();
            log.error("Bad request from client service: {}", errorMessage);
            throw new UserServiceException(errorMessage);

        } catch (FeignException ex) {
            log.error("Feign client error: {}", ex.getMessage());
            throw new UserServiceException("Failed to communicate with external service: " + ex.getMessage());

        } catch (IllegalArgumentException ex) {
            log.error("JWT parsing error: {}", ex.getMessage());
            throw new UserServiceException("Invalid JWT token format: " + ex.getMessage());

        } catch (Exception ex) {
            log.error("Unexpected error during enrollment", ex);
            throw new UserServiceException("Internal server error: " + ex.getMessage());
        }
    }

    /**
     * Extract JWT token from Authorization header
     */
    private String getJwtFromHeader(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");

        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7); // Remove "Bearer " prefix
        }

        throw new UserServiceException("JWT token is missing or invalid in Authorization header");
    }
}