package com.lms.progressservice.repository;

import com.lms.progressservice.model.Progress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProgressRepository extends JpaRepository<Progress, String> {
    List<Progress> findByUserIdAndCourseId(Long userId, String courseId);
    Optional<Progress> findFirstByUserIdAndCourseId(Long userId, String courseId);

    List<Progress> findByUserId(Long userId);
}
