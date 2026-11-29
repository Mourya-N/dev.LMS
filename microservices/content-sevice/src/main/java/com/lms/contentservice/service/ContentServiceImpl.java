package com.lms.contentservice.service;

import com.lms.contentservice.client.ProgressClient;
import com.lms.contentservice.dto.ContentRequestDTO;
import com.lms.contentservice.dto.ContentResponseDTO;
import com.lms.contentservice.dto.ProgressRequest;
import com.lms.contentservice.dto.ProgressResponse;
import com.lms.contentservice.dto.ReorderContentDTO;
import com.lms.contentservice.model.Content;
import com.lms.contentservice.model.Section;
import com.lms.contentservice.repository.ContentRepository;
import com.lms.contentservice.repository.SectionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContentServiceImpl implements ContentService {

    private final ContentRepository contentRepository;
    @Autowired
    private final SectionRepository sectionRepository;

    private  final ProgressClient progressClient;

    @Override
    public ContentResponseDTO createContent(ContentRequestDTO dto) {
        Section section = null;
        if (dto.getSectionId() != null) {
            section = sectionRepository.findById(dto.getSectionId())
                    .orElseThrow(() -> new EntityNotFoundException("Section not found"));
        }
        Content content = Content.builder()
                .id(UUID.randomUUID().toString())
                .title(dto.getTitle())
                .description(dto.getDescription())
                .contentType(Content.ContentType.valueOf(dto.getContentType().toUpperCase()))
                .videoUrl(dto.getVideoUrl())
                .thumbnailUrl(dto.getThumbnailUrl())
                .duration(dto.getDuration())
                .sequenceNumber(dto.getSequenceNumber())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .organizationId(dto.getOrganizationId())
                .sectionId(section)
                .courseId(dto.getCourseId())
                .isGlobal(dto.getIsGlobal() != null ? dto.getIsGlobal() : false)
                .isPublished(dto.getIsPublished() != null ? dto.getIsPublished() : false)
                .build();

        Content saved = contentRepository.save(content);
        updateSectionDuration(content.getSectionId().getId());
        return mapToDTO(saved);
    }

    @Override
    public List<ContentResponseDTO> getContentById(String id) {
        return contentRepository.findById(id)
                .map(content -> List.of(mapToDTO(content))) // wrap in a list
                .orElse(List.of()); // return empty list if not found
    }

    @Override
    public List<ContentResponseDTO> getAllPublishedContents() {
        return contentRepository.findByIsPublishedTrue()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ContentResponseDTO> getContentsByOrganization(String orgId) {
        return contentRepository.findByOrganizationId(orgId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ContentResponseDTO> getContentsByCourse(String courseId) {
        return contentRepository.findByCourseIdOrderBySectionId_SequenceNumberAscSequenceNumberAsc(courseId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ContentResponseDTO updateContent(String contentId, ContentRequestDTO dto) {
        Content existingContent = contentRepository.findById(contentId)
                .orElseThrow(() -> new EntityNotFoundException("Content not found with id: " + contentId));

        // Optional: Validate section exists
        Section section = sectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new EntityNotFoundException("Section not found with id: " + dto.getSectionId()));

        // Update fields
        existingContent.setTitle(dto.getTitle());
        existingContent.setDescription(dto.getDescription());
        existingContent.setContentType(Content.ContentType.valueOf(dto.getContentType().toUpperCase()));
        if (dto.getVideoUrl() != null && !dto.getVideoUrl().startsWith("/api/contents/stream/")) {
            existingContent.setVideoUrl(dto.getVideoUrl());
        }
        existingContent.setThumbnailUrl(dto.getThumbnailUrl());
        existingContent.setDuration(dto.getDuration());
        existingContent.setSequenceNumber(dto.getSequenceNumber());
        existingContent.setStartTime(dto.getStartTime());
        existingContent.setEndTime(dto.getEndTime());
        existingContent.setOrganizationId(dto.getOrganizationId());
        existingContent.setCourseId(dto.getCourseId());
        existingContent.setSectionId(section);
        existingContent.setIsPublished(dto.getIsPublished() != null ? dto.getIsPublished() : false);
        existingContent.setIsGlobal(dto.getIsGlobal() != null ? dto.getIsGlobal() : false);

        Content updated = contentRepository.save(existingContent);

        // Auto-update section duration
        if (dto.getDuration() != null) {
            updateSectionDuration(dto.getSectionId());
        }

        return mapToDTO(updated);
    }


    @Override
    public void deleteContent(String id) {

        Content content = contentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Content not found with id: " + id));
        if (!contentRepository.existsById(id)) {
            throw new EntityNotFoundException("Content not found with id: " + id);
        }

        String sectionId = content.getSectionId().getId();
        contentRepository.deleteById(id);
        updateSectionDuration(sectionId);

    }

    @Override
    @Transactional
    public void deleteContentByCourseId(String courseId) {
        List<Content> contents = contentRepository.findByCourseId(courseId);
        contentRepository.deleteAll(contents);
        log.info("Deleted all contents for courseId: {}", courseId);
    }

    @Override
    public List<ContentResponseDTO> getPublishedContentsByCourse(String courseId) {
        return contentRepository.findByIsPublishedTrueAndCourseId(courseId)
                .stream()
                .sorted((c1, c2) -> {
                    Integer secSeq1 = c1.getSectionId() != null && c1.getSectionId().getSequenceNumber() != null
                            ? c1.getSectionId().getSequenceNumber() : Integer.MAX_VALUE;
                    Integer secSeq2 = c2.getSectionId() != null && c2.getSectionId().getSequenceNumber() != null
                            ? c2.getSectionId().getSequenceNumber() : Integer.MAX_VALUE;
                    int comp = secSeq1.compareTo(secSeq2);
                    if (comp != 0) return comp;
                    Integer seq1 = c1.getSequenceNumber() != null ? c1.getSequenceNumber() : Integer.MAX_VALUE;
                    Integer seq2 = c2.getSequenceNumber() != null ? c2.getSequenceNumber() : Integer.MAX_VALUE;
                    return seq1.compareTo(seq2);
                })
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void publishContent(String id) {
        Content content = contentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Content not found with id: " + id));

        content.setIsPublished(true);
        contentRepository.save(content);
    }

    @Override
    public void unpublishContent(String id) {
        Content content = contentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Content not found with id: " + id));

        if (!Boolean.TRUE.equals(content.getIsPublished())) {
            // Already unpublished or null, skip update
            return;
        }

        content.setIsPublished(false);
        contentRepository.save(content);
    }

    @Override
    public List<ContentResponseDTO> getContentsBySectionId(String sectionId) {
        List<Content> contents = contentRepository.findBySectionId_IdAndIsPublishedTrueOrderBySequenceNumberAsc(sectionId);
        return contents.stream().map(this::mapToDTO).toList();
    }

    @Override
    @Transactional
    public List<ContentResponseDTO> dragAndDropContent(ReorderContentDTO dto) {
        if (dto.getContentId() == null || dto.getTargetSectionId() == null || dto.getTargetIndex() == null) {
            throw new IllegalArgumentException("contentId, targetSectionId and targetIndex are required");
        }

        Content content = contentRepository.findById(dto.getContentId())
                .orElseThrow(() -> new EntityNotFoundException("Content not found with id: " + dto.getContentId()));

        Section sourceSection = content.getSectionId();
        if (sourceSection == null) {
            throw new IllegalArgumentException("Content is not assigned to any section");
        }

        Section targetSection = sectionRepository.findById(dto.getTargetSectionId())
                .orElseThrow(() -> new EntityNotFoundException("Section not found with id: " + dto.getTargetSectionId()));

        if (!targetSection.getCourseId().equals(content.getCourseId())) {
            throw new IllegalArgumentException("Target section must belong to the same course as content");
        }

        boolean sameSection = sourceSection.getId().equals(targetSection.getId());

        if (sameSection) {
            List<Content> sectionContents = getOrderedContentsBySectionId(sourceSection.getId());
            sectionContents.removeIf(c -> c.getId().equals(content.getId()));

            int safeIndex = Math.max(0, Math.min(dto.getTargetIndex(), sectionContents.size()));
            sectionContents.add(safeIndex, content);

            resequence(sectionContents);
            contentRepository.saveAll(sectionContents);

            return sectionContents.stream().map(this::mapToDTO).toList();
        }

        List<Content> sourceContents = getOrderedContentsBySectionId(sourceSection.getId());
        sourceContents.removeIf(c -> c.getId().equals(content.getId()));
        resequence(sourceContents);
        contentRepository.saveAll(sourceContents);

        content.setSectionId(targetSection);
        List<Content> targetContents = getOrderedContentsBySectionId(targetSection.getId());
        targetContents.removeIf(c -> c.getId().equals(content.getId()));

        int safeIndex = Math.max(0, Math.min(dto.getTargetIndex(), targetContents.size()));
        targetContents.add(safeIndex, content);

        resequence(targetContents);
        contentRepository.saveAll(targetContents);

        updateSectionDuration(sourceSection.getId());
        updateSectionDuration(targetSection.getId());

        return targetContents.stream().map(this::mapToDTO).toList();
    }

    @Override
    public ProgressResponse markContentAsWatched(ProgressRequest request) {
        // Optionally log or validate before sending
        log.info(" ***  # entering in Feign client update");
        return progressClient.updateProgress(request);
    }

    public void updateSectionDuration(String sectionId) {
        List<Content> contents = contentRepository.findBySectionId_Id(sectionId);
        int totalDuration = contents.stream()
                .filter(c -> c.getDuration() != null)
                .mapToInt(Content::getDuration)
                .sum();

        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new EntityNotFoundException("Section not found"));
        section.setDuration(totalDuration);
        sectionRepository.save(section);
    }



    private ContentResponseDTO mapToDTO(Content content) {
        String videoUrl = content.getVideoUrl();
        if (videoUrl != null && !videoUrl.isEmpty() && (videoUrl.contains("cloudinary.com") || videoUrl.contains("cloudinary"))) {
            videoUrl = "/api/contents/stream/" + content.getId() + ".mp4";
        }

        return ContentResponseDTO.builder()
                .id(content.getId())
                .title(content.getTitle())
                .description(content.getDescription())
                .contentType(content.getContentType().toString())
                .videoUrl(videoUrl)
                .thumbnailUrl(content.getThumbnailUrl())
                .duration(content.getDuration())
                .sequenceNumber(content.getSequenceNumber())
                .startTime(content.getStartTime())
                .endTime(content.getEndTime())
                .organizationId(content.getOrganizationId())
                .sectionId(content.getSectionId() != null ? content.getSectionId().getId() : null)
                .courseId(content.getCourseId())
                .isGlobal(content.getIsGlobal())
                .isPublished(content.getIsPublished())
                .createdAt(content.getCreatedAt())
                .build();
    }

    private List<Content> getOrderedContentsBySectionId(String sectionId) {
        return contentRepository.findBySectionId_IdOrderBySequenceNumberAsc(sectionId);
    }

    private void resequence(List<Content> contents) {
        for (int i = 0; i < contents.size(); i++) {
            contents.get(i).setSequenceNumber(i + 1);
        }
    }

    @Override
    public String getRawVideoUrl(String id) {
        return contentRepository.findById(id)
                .map(Content::getVideoUrl)
                .orElse(null);
    }
}
