package com.lms.courseservice.repository;

import com.lms.courseservice.model.CourseInstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseInstructorRepository extends JpaRepository<CourseInstructor, String> {
    List<CourseInstructor> findByCourseId(String courseId);
}
