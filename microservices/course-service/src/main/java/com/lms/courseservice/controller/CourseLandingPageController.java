package com.lms.courseservice.controller;

import com.lms.courseservice.dto.*;
import com.lms.courseservice.service.CourseFAQService;
import com.lms.courseservice.service.CourseInstructorService;
import com.lms.courseservice.service.CourseReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/courses/{courseId}")
@RequiredArgsConstructor
public class CourseLandingPageController {

    private final CourseFAQService faqService;
    private final CourseInstructorService instructorService;
    private final CourseReviewService reviewService;

    // ---------------------- FAQs ----------------------

    @PostMapping("/faqs")
    public ResponseEntity<CourseFAQResponseDTO> createFAQ(
            @PathVariable String courseId,
            @Valid @RequestBody CourseFAQRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(faqService.createFAQ(request));
    }

    @GetMapping("/faqs")
    public ResponseEntity<List<CourseFAQResponseDTO>> getFAQs(@PathVariable String courseId) {
        return ResponseEntity.ok(faqService.getFAQsByCourseId(courseId));
    }

    @PutMapping("/faqs/{faqId}")
    public ResponseEntity<CourseFAQResponseDTO> updateFAQ(
            @PathVariable String courseId,
            @PathVariable String faqId,
            @Valid @RequestBody CourseFAQRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(faqService.updateFAQ(faqId, request));
    }

    @DeleteMapping("/faqs/{faqId}")
    public ResponseEntity<Void> deleteFAQ(@PathVariable String faqId) {
        faqService.deleteFAQ(faqId);
        return ResponseEntity.noContent().build();
    }

    /**
     * POST /api/courses/{courseId}/faqs/bulk-upload
     * Accepts a .xlsx file with columns: question, answer (header row 2, data from row 3)
     */
    @PostMapping("/faqs/bulk-upload")
    public ResponseEntity<BulkFAQUploadResponseDTO> bulkUploadFAQs(
            @PathVariable String courseId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(faqService.bulkUploadFAQs(courseId, file));
    }

    // ---------------------- Instructors ----------------------

    @PostMapping("/instructors")
    public ResponseEntity<CourseInstructorResponseDTO> createInstructor(
            @PathVariable String courseId,
            @Valid @RequestBody CourseInstructorRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(instructorService.createInstructor(request));
    }

    @GetMapping("/instructors")
    public ResponseEntity<List<CourseInstructorResponseDTO>> getInstructors(@PathVariable String courseId) {
        return ResponseEntity.ok(instructorService.getInstructorsByCourseId(courseId));
    }

    @PutMapping("/instructors/{instructorId}")
    public ResponseEntity<CourseInstructorResponseDTO> updateInstructor(
            @PathVariable String courseId,
            @PathVariable String instructorId,
            @Valid @RequestBody CourseInstructorRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(instructorService.updateInstructor(instructorId, request));
    }

    @DeleteMapping("/instructors/{instructorId}")
    public ResponseEntity<Void> deleteInstructor(@PathVariable String instructorId) {
        instructorService.deleteInstructor(instructorId);
        return ResponseEntity.noContent().build();
    }

    // ---------------------- Reviews ----------------------

    @PostMapping("/reviews")
    public ResponseEntity<CourseReviewResponseDTO> createReview(
            @PathVariable String courseId,
            @Valid @RequestBody CourseReviewRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(reviewService.createReview(request));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<CourseReviewResponseDTO>> getReviews(@PathVariable String courseId) {
        return ResponseEntity.ok(reviewService.getReviewsByCourseId(courseId));
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<CourseReviewResponseDTO> updateReview(
            @PathVariable String courseId,
            @PathVariable String reviewId,
            @Valid @RequestBody CourseReviewRequestDTO request) {
        request.setCourseId(courseId);
        return ResponseEntity.ok(reviewService.updateReview(reviewId, request));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable String reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }
}
