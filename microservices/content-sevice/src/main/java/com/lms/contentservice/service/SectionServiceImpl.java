package com.lms.contentservice.service;

import com.lms.contentservice.dto.*;
import com.lms.contentservice.mapper.ContentMapper;
import com.lms.contentservice.model.Content;
import com.lms.contentservice.model.Section;
import com.lms.contentservice.repository.ContentRepository;
import com.lms.contentservice.repository.SectionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SectionServiceImpl implements SectionService {

    private final SectionRepository sectionRepository;
    private final ContentRepository contentRepository;
    private final ContentMapper contentMapper;

    @Override
    public SectionResponseDTO createSection(SectionRequestDTO dto) {
        // Auto-generate sequence number if not provided
        Integer sequenceNumber = dto.getSequenceNumber();
        if (sequenceNumber == null) {
            sequenceNumber = getNextSequenceNumber(dto.getCourseId());
        }

        Section section = Section.builder()
                .id(UUID.randomUUID().toString())
                .title(dto.getTitle())
                .description(dto.getDescription())
                .courseId(dto.getCourseId())
                .organizationId(dto.getOrganizationId())
                .sequenceNumber(sequenceNumber)
                .isFree(dto.getIsFree() != null ? dto.getIsFree() : true)
                .prerequisiteSectionIds(dto.getPrerequisiteSectionIds())
                .notesUrl(dto.getNotesUrl())
                .isPublished(false)
                .isDeleted(false)
                .duration(0)
                .build();

        return mapToDTO(sectionRepository.save(section));
    }

    @Override
    @Transactional
    public SectionResponseDTO updateSection(String id, SectionRequestDTO dto) {
        Section section = sectionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Section not found with id: " + id));

        // Update fields
        if (dto.getTitle() != null) {
            section.setTitle(dto.getTitle());
        }
        if (dto.getDescription() != null) {
            section.setDescription(dto.getDescription());
        }
        if (dto.getSequenceNumber() != null) {
            section.setSequenceNumber(dto.getSequenceNumber());
        }
        if (dto.getIsFree() != null) {
            section.setIsFree(dto.getIsFree());
        }
        if (dto.getPrerequisiteSectionIds() != null) {
            section.setPrerequisiteSectionIds(dto.getPrerequisiteSectionIds());
        }
        if (dto.getNotesUrl() != null) {
            section.setNotesUrl(dto.getNotesUrl());
        }

        return mapToDTO(sectionRepository.save(section));
    }

    @Override
    public List<SectionResponseDTO> getSectionsByCourse(String courseId, boolean onlyPublished) {
        List<Section> sections = onlyPublished
                ? sectionRepository.findByCourseIdAndIsPublishedTrueOrderBySequenceNumber(courseId)
                : sectionRepository.findByCourseIdOrderBySequenceNumber(courseId);

        return sections.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public SectionResponseDTO getSectionById(String id) {
        Section section = sectionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Section not found with id: " + id));
        return mapToDTO(section);
    }

    @Override
    @Transactional
    public void deleteSection(String id) {
        Section section = sectionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Section not found with id: " + id));

        sectionRepository.delete(section);
    }

    @Override
    @Transactional
    public void deleteSectionsByCourseId(String courseId) {
        List<Section> sections = sectionRepository.findByCourseIdOrderBySequenceNumber(courseId);
        sectionRepository.deleteAll(sections);
    }

    @Override
    public SectionResponseDTO publishSection(String id) {
        Section section = sectionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Section not found"));
        section.setIsPublished(true);
        return mapToDTO(sectionRepository.save(section));
    }

    @Override
    public SectionResponseDTO unpublishSection(String id) {
        Section section = sectionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Section not found"));
        section.setIsPublished(false);
        return mapToDTO(sectionRepository.save(section));
    }

    @Override
    public List<SectionWithContentsDTO> getContentsGroupedBySections(String courseId) {
        List<Section> sections = sectionRepository.findByCourseIdAndIsDeletedFalseOrderBySequenceNumberAsc(courseId);

        return sections.stream().map(section -> {
            List<Content> contents = contentRepository.findBySectionId_IdAndIsPublishedTrue(section.getId());
            List<ContentResponseDTO> contentDTOs = contents.stream()
                    .map(contentMapper::toDTO)
                    .toList();

            return SectionWithContentsDTO.builder()
                    .sectionId(section.getId())
                    .sectionTitle(section.getTitle())
                    .sequenceNumber(section.getSequenceNumber())
                    .notesUrl(section.getNotesUrl())
                    .contents(contentDTOs)
                    .build();
        }).toList();
    }

    @Override
    @Transactional
    public List<SectionResponseDTO> reorderSections(String courseId, ReorderSectionsDTO dto) {
        // Validate that all sections belong to the course
        List<String> sectionIds = dto.getSections().stream()
                .map(ReorderSectionsDTO.SectionOrderDTO::getSectionId)
                .toList();

        List<Section> sections = sectionRepository.findAllById(sectionIds);

        if (sections.size() != sectionIds.size()) {
            throw new EntityNotFoundException("One or more sections not found");
        }

        // Verify all sections belong to the same course
        boolean allBelongToCourse = sections.stream()
                .allMatch(s -> s.getCourseId().equals(courseId));

        if (!allBelongToCourse) {
            throw new IllegalArgumentException("All sections must belong to the specified course");
        }

        // Update sequence numbers
        for (ReorderSectionsDTO.SectionOrderDTO orderDTO : dto.getSections()) {
            Section section = sections.stream()
                    .filter(s -> s.getId().equals(orderDTO.getSectionId()))
                    .findFirst()
                    .orElseThrow();

            section.setSequenceNumber(orderDTO.getSequenceNumber());
        }

        List<Section> savedSections = sectionRepository.saveAll(sections);

        return savedSections.stream()
                .sorted((s1, s2) -> Integer.compare(s1.getSequenceNumber(), s2.getSequenceNumber()))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private Integer getNextSequenceNumber(String courseId) {
        List<Section> existingSections = sectionRepository.findByCourseIdOrderBySequenceNumber(courseId);
        if (existingSections.isEmpty()) {
            return 1;
        }
        return existingSections.get(existingSections.size() - 1).getSequenceNumber() + 1;
    }

    private SectionResponseDTO mapToDTO(Section section) {
        return SectionResponseDTO.builder()
                .id(section.getId())
                .title(section.getTitle())
                .description(section.getDescription())
                .courseId(section.getCourseId())
                .organizationId(section.getOrganizationId())
                .sequenceNumber(section.getSequenceNumber())
                .isFree(section.getIsFree())
                .prerequisiteSectionIds(section.getPrerequisiteSectionIds())
                .notesUrl(section.getNotesUrl())
                .duration(section.getDuration())
                .isPublished(section.getIsPublished())
                .createdAt(section.getCreatedAt())
                .updatedAt(section.getUpdatedAt())
                .build();
    }
}