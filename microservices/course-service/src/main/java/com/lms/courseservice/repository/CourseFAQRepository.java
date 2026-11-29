package com.lms.courseservice.repository;

import com.lms.courseservice.model.CourseFAQ;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseFAQRepository extends JpaRepository<CourseFAQ, String> {
    List<CourseFAQ> findByCourseId(String courseId);
}
