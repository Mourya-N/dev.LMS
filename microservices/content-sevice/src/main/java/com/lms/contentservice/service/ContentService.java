package com.lms.contentservice.service;

import com.lms.contentservice.dto.ContentRequestDTO;
import com.lms.contentservice.dto.ContentResponseDTO;
import com.lms.contentservice.dto.ProgressRequest;
import com.lms.contentservice.dto.ProgressResponse;
import com.lms.contentservice.dto.ReorderContentDTO;
import java.util.List;

public interface ContentService {
    ContentResponseDTO createContent(ContentRequestDTO dto);
    List<ContentResponseDTO> getContentById(String id);
    List<ContentResponseDTO> getAllPublishedContents();
    List<ContentResponseDTO> getContentsByOrganization(String orgId);
    List<ContentResponseDTO> getContentsByCourse(String courseId);
    ContentResponseDTO updateContent(String id, ContentRequestDTO dto);
    void deleteContent(String id);
    void deleteContentByCourseId(String courseId);
    List<ContentResponseDTO> getPublishedContentsByCourse(String courseId);
    void publishContent(String id);
    void unpublishContent(String id);
    List<ContentResponseDTO> getContentsBySectionId(String sectionId);
    List<ContentResponseDTO> dragAndDropContent(ReorderContentDTO dto);
    void updateSectionDuration(String sectionId);
    ProgressResponse markContentAsWatched(ProgressRequest request);
    String getRawVideoUrl(String id);
}
