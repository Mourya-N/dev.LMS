package com.lms.userservice.client;

import com.lms.userservice.dto.request.EnrollmentDto;
import com.lms.userservice.exception.UserServiceException;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

@Component
public class EnrollmentFallback implements EnrollmentClient {
    @Override
    public ResponseEntity<EnrollmentDto> enroll(Long userId, String courseId) {
        throw new UserServiceException("Enrollment service is currently unavailable.");
    }
}

