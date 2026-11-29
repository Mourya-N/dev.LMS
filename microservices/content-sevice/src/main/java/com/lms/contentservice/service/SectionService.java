package com.lms.contentservice.service;

import com.lms.contentservice.dto.SectionRequestDTO;
import com.lms.contentservice.dto.SectionResponseDTO;
import com.lms.contentservice.dto.SectionWithContentsDTO;
import com.lms.contentservice.dto.ReorderSectionsDTO;

import java.util.List;

public interface SectionService {
    SectionResponseDTO createSection(SectionRequestDTO dto);
    SectionResponseDTO updateSection(String id, SectionRequestDTO dto);
    List<SectionResponseDTO> getSectionsByCourse(String courseId, boolean onlyPublished);
    SectionResponseDTO getSectionById(String id);
    void deleteSection(String id);
    void deleteSectionsByCourseId(String courseId);
    SectionResponseDTO publishSection(String id);
    SectionResponseDTO unpublishSection(String id);
    List<SectionWithContentsDTO> getContentsGroupedBySections(String courseId);
    List<SectionResponseDTO> reorderSections(String courseId, ReorderSectionsDTO dto);
}