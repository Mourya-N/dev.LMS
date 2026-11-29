package com.lms.forumservice.service;

import com.lms.forumservice.client.UserClient;
import com.lms.forumservice.dto.request.ReviewRequestDto;
import com.lms.forumservice.dto.request.ReviewReplyRequestDto;
import com.lms.forumservice.dto.request.UserResponse;
import com.lms.forumservice.dto.response.ReviewResponseDto;
import com.lms.forumservice.model.Review;
import com.lms.forumservice.repository.ReviewRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserClient userClient;

    public ReviewService(ReviewRepository reviewRepository, UserClient userClient) {
        this.reviewRepository = reviewRepository;
        this.userClient = userClient;
    }

    @Transactional
    public ReviewResponseDto addReview(String courseId, Long studentId, ReviewRequestDto requestDto) {
        log.info("Adding review for course {} by student {}", courseId, studentId);

        String studentName = "Student";
        try {
            UserResponse user = userClient.getUserById(studentId);
            if (user != null && user.getName() != null) {
                studentName = user.getName();
            }
        } catch (Exception e) {
            log.error("Failed to fetch student details from UserClient for ID {}", studentId, e);
        }

        Review review = new Review();
        review.setCourseId(courseId);
        review.setStudentId(studentId);
        review.setStudentName(studentName);
        review.setRating(requestDto.getRating());
        review.setComment(requestDto.getComment());

        Review saved = reviewRepository.save(review);
        log.info("Saved review with ID {}", saved.getId());

        return toDto(saved);
    }

    public List<ReviewResponseDto> getReviewsForCourse(String courseId) {
        List<Review> reviews = reviewRepository.findByCourseId(courseId);
        return reviews.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public ReviewResponseDto replyToReview(Long reviewId, ReviewReplyRequestDto requestDto) {
        log.info("Replying to review {}", reviewId);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with ID: " + reviewId));

        review.setAdminReply(requestDto.getReply());
        review.setRepliedAt(LocalDateTime.now());

        Review saved = reviewRepository.save(review);
        return toDto(saved);
    }

    @Transactional
    public ReviewResponseDto updateReview(Long reviewId, ReviewRequestDto requestDto) {
        log.info("Updating review ID {}", reviewId);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with ID: " + reviewId));

        review.setRating(requestDto.getRating());
        review.setComment(requestDto.getComment());
        Review saved = reviewRepository.save(review);
        return toDto(saved);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        log.info("Deleting review ID {}", reviewId);
        reviewRepository.deleteById(reviewId);
    }

    @Transactional
    public void cloneReviews(String sourceCourseId, String targetCourseId) {
        log.info("Cloning reviews from course {} to {}", sourceCourseId, targetCourseId);
        List<Review> sourceReviews = reviewRepository.findByCourseId(sourceCourseId);
        for (Review orig : sourceReviews) {
            Review clone = new Review();
            clone.setCourseId(targetCourseId);
            clone.setStudentId(orig.getStudentId());
            clone.setStudentName(orig.getStudentName());
            clone.setRating(orig.getRating());
            clone.setComment(orig.getComment());
            clone.setAdminReply(orig.getAdminReply());
            clone.setRepliedAt(orig.getRepliedAt());
            reviewRepository.save(clone);
        }
    }

    private ReviewResponseDto toDto(Review review) {
        return ReviewResponseDto.builder()
                .id(review.getId())
                .courseId(review.getCourseId())
                .studentId(review.getStudentId())
                .studentName(review.getStudentName())
                .rating(review.getRating())
                .comment(review.getComment())
                .adminReply(review.getAdminReply())
                .createdAt(review.getCreatedAt())
                .repliedAt(review.getRepliedAt())
                .build();
    }
}
