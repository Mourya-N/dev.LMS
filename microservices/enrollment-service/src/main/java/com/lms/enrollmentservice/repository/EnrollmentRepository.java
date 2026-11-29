package com.lms.enrollmentservice.repository;



import com.lms.enrollmentservice.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUserId(Long userId);
    List<Enrollment> findByCourseId(String courseId);
    Optional<Enrollment> findByUserIdAndCourseId(Long userId, String courseId);
    @Query("SELECT e.courseId FROM Enrollment e WHERE e.userId = :userId")
    List<String> findCourseIdsByUserId(@Param("userId") Long userId);
}

