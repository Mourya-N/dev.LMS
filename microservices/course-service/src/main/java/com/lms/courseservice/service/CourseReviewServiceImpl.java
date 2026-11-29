package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseReviewRequestDTO;
import com.lms.courseservice.dto.CourseReviewResponseDTO;
import com.lms.courseservice.model.CourseReview;
import com.lms.courseservice.repository.CourseReviewRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseReviewServiceImpl implements CourseReviewService {

    private final CourseReviewRepository reviewRepository;

    @Override
    public CourseReviewResponseDTO createReview(CourseReviewRequestDTO request) {
        CourseReview review = CourseReview.builder()
                .id(UUID.randomUUID().toString())
                .courseId(request.getCourseId())
                .studentId(request.getStudentId())
                .comment(request.getComment())
                .rating(request.getRating())
                .build();
        return mapToDTO(reviewRepository.save(review));
    }

    @Override
    public List<CourseReviewResponseDTO> getReviewsByCourseId(String courseId) {
        return reviewRepository.findByCourseId(courseId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseReviewResponseDTO updateReview(String reviewId, CourseReviewRequestDTO request) {
        CourseReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));

        review.setComment(request.getComment());
        review.setRating(request.getRating());
        return mapToDTO(reviewRepository.save(review));
    }

    @Override
    public void deleteReview(String reviewId) {
        CourseReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));
        reviewRepository.delete(review);
    }


    private CourseReviewResponseDTO mapToDTO(CourseReview review) {
        return CourseReviewResponseDTO.builder()
                .id(review.getId())
                .courseId(review.getCourseId())
                .studentId(review.getStudentId())
                .comment(review.getComment())
                .rating(review.getRating())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }
}
