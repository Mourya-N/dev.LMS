package com.lms.progressservice.repository;

import com.lms.progressservice.model.VideoProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VideoProgressRepository extends JpaRepository<VideoProgress, Long> {
    Optional<VideoProgress> findByUserIdAndContentId(Long userId, String contentId);
    List<VideoProgress> findByUserIdAndCourseId(Long userId, String courseId);
}
