package com.lms.assignmentservice.repository;

import com.lms.assignmentservice.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByCourseId(String courseId);
    List<Task> findByCourseIdAndPublished(String courseId, boolean published);
}
