package com.lms.courseservice.repository;

import com.lms.courseservice.model.CourseReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseReviewRepository extends JpaRepository<CourseReview, String> {
    List<CourseReview> findByCourseId(String courseId);
}
