package com.lms.courseservice.repository;

import com.lms.courseservice.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {
    List<Course> findByOrganizationIdAndIsDeletedFalseOrderByCreatedAtDesc(String orgId);
    List<Course> findByIsPublishedTrueAndIsDeletedFalseOrderByCreatedAtDesc();
    List<Course> findByCategoryAndIsDeletedFalseOrderByCreatedAtDesc(String category);
    List<Course> findByIsDeletedFalseOrderByCreatedAtDesc();
}
