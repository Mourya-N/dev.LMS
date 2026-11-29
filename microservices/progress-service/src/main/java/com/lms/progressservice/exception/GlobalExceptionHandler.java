package com.lms.progressservice.exception;

import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(FeignException.class)
    public ResponseEntity<String> handleFeignException(FeignException ex) {
        // Optional: log error for debugging
        return ResponseEntity
                .status(ex.status() != -1 ? ex.status() : HttpStatus.BAD_GATEWAY.value())
                .body("Error while communicating with remote service: " + ex.getMessage());
    }

    @ExceptionHandler(ProgressException.class)
    public ResponseEntity<String> handleEnrollmentException(ProgressException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> handleGenericException(Exception ex) {
        return new ResponseEntity<>("Internal Server Error: " + ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
