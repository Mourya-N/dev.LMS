package com.lms.forumservice.controller;

import com.lms.forumservice.dto.request.ReviewRequestDto;
import com.lms.forumservice.dto.request.ReviewReplyRequestDto;
import com.lms.forumservice.dto.response.ReviewResponseDto;
import com.lms.forumservice.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/forum")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/courses/{courseId}/reviews")
    public ResponseEntity<ReviewResponseDto> addReview(
            @PathVariable String courseId,
            @Valid @RequestBody ReviewRequestDto requestDto) {
        Long studentId = requestDto.getStudentId();
        if (studentId == null) {
            throw new IllegalArgumentException("Student ID is required");
        }
        ReviewResponseDto response = reviewService.addReview(courseId, studentId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/courses/{courseId}/reviews")
    public ResponseEntity<List<ReviewResponseDto>> getReviewsForCourse(@PathVariable String courseId) {
        List<ReviewResponseDto> response = reviewService.getReviewsForCourse(courseId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reviews/{reviewId}/reply")
    public ResponseEntity<ReviewResponseDto> replyToReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewReplyRequestDto requestDto) {
        ReviewResponseDto response = reviewService.replyToReview(reviewId, requestDto);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<ReviewResponseDto> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequestDto requestDto) {
        ReviewResponseDto response = reviewService.updateReview(reviewId, requestDto);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/courses/{sourceCourseId}/clone-reviews/{targetCourseId}")
    public ResponseEntity<Void> cloneReviews(
            @PathVariable String sourceCourseId,
            @PathVariable String targetCourseId) {
        reviewService.cloneReviews(sourceCourseId, targetCourseId);
        return ResponseEntity.ok().build();
    }
}
