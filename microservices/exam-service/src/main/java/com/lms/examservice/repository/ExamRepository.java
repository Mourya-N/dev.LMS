package com.lms.examservice.repository;

import com.lms.examservice.enums.ExamVisibility;
import com.lms.examservice.model.Exam;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByVisibilityAndStartTimeBefore(
            ExamVisibility visibility,
            LocalDateTime currentTime
    );
    List<Exam> findAllByCreatedBy(String id);
    List<Exam> findAllByOrganizationId(String organizationId);
    List<Exam> findByVisibilityAndOrganizationIdAndStartTimeBefore(
            ExamVisibility visibility,
            String organizationId,
            LocalDateTime currentTime
    );
    List<Exam> findByCourseId(String courseId);
}
