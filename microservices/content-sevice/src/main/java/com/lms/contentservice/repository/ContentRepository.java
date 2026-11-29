package com.lms.contentservice.repository;

import com.lms.contentservice.model.Content;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContentRepository extends JpaRepository<Content, String> {

    List<Content> findByOrganizationId(String organizationId);

    List<Content> findByCourseId(String courseId);
    List<Content> findByCourseIdOrderBySectionId_SequenceNumberAscSequenceNumberAsc(String courseId);

    List<Content> findByIsPublishedTrue();

    List<Content> findByIsPublishedTrueAndCourseId(String courseId);

    List<Content> findBySectionId_IdAndIsPublishedTrue(String sectionId);
    List<Content> findBySectionId_IdAndIsPublishedTrueOrderBySequenceNumberAsc(String sectionId);

    List<Content> findBySectionId_Id(String sectionId);
    List<Content> findBySectionId_IdOrderBySequenceNumberAsc(String sectionId);



}
