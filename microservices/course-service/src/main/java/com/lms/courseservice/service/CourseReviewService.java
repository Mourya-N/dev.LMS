package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseReviewRequestDTO;
import com.lms.courseservice.dto.CourseReviewResponseDTO;

import java.util.List;

public interface CourseReviewService {
    CourseReviewResponseDTO createReview(CourseReviewRequestDTO request);
    List<CourseReviewResponseDTO> getReviewsByCourseId(String courseId);
    CourseReviewResponseDTO updateReview(String reviewId, CourseReviewRequestDTO request);
    void deleteReview(String reviewId);
}
