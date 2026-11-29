package com.lms.courseservice.repository;

import com.lms.courseservice.model.CourseOutcome;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseOutcomeRepository extends JpaRepository<CourseOutcome, String> {
    List<CourseOutcome> findByCourseIdOrderBySequenceNumberAsc(String courseId);
}
