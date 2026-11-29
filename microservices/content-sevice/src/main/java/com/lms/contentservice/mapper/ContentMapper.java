package com.lms.contentservice.mapper;

import com.lms.contentservice.dto.ContentResponseDTO;
import com.lms.contentservice.model.Content;
import org.springframework.stereotype.Component;

@Component
public class ContentMapper {

    public ContentResponseDTO toDTO(Content content) {
        return ContentResponseDTO.builder()
                .id(content.getId())
                .title(content.getTitle())
                .description(content.getDescription())
                .contentType(content.getContentType().toString())
                .videoUrl(content.getVideoUrl())
                .thumbnailUrl(content.getThumbnailUrl())
                .duration(content.getDuration())
                .sequenceNumber(content.getSequenceNumber())
                .startTime(content.getStartTime())
                .endTime(content.getEndTime())
                .organizationId(content.getOrganizationId())
                .courseId(content.getCourseId())
                .sectionId(content.getSectionId() != null ? content.getSectionId().getId() : null)
                .isPublished(content.getIsPublished())
                .createdAt(content.getCreatedAt())
                .build();
    }
}
