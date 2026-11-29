package com.lms.contentservice.repository;

import com.lms.contentservice.model.Section;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SectionRepository extends JpaRepository<Section, String> {
    List<Section> findByCourseIdAndIsPublishedTrueOrderBySequenceNumber(String courseId);
    List<Section> findByCourseIdOrderBySequenceNumber(String courseId);
    List<Section> findByOrganizationId(String organizationId);
    List<Section> findByCourseIdAndIsDeletedFalseOrderBySequenceNumberAsc(String courseId);
}
