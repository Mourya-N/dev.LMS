package com.lms.communityservice.service;

import com.lms.communityservice.client.EnrollmentClient;
import com.lms.communityservice.client.UserClient;
import com.lms.communityservice.client.NotificationClient;
import com.lms.communityservice.dto.AnnouncementRequest;
import com.lms.communityservice.dto.EnrollmentResponse;
import com.lms.communityservice.dto.UserResponse;
import com.lms.communityservice.dto.InAppNotificationRequestDTO;
import com.lms.communityservice.model.Announcement;
import com.lms.communityservice.repository.AnnouncementRepository;
import com.lms.communityservice.dto.LMSNotificationEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnnouncementService {

    @Autowired
    private AnnouncementRepository announcementRepository;

    @Autowired
    private EnrollmentClient enrollmentClient;

    @Autowired
    private UserClient userClient;

    @Autowired
    private NotificationClient notificationClient;

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Transactional
    public Announcement createAnnouncement(AnnouncementRequest request, String organizationId) {
        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle());
        announcement.setDescription(request.getDescription());
        announcement.setOrganizationId(organizationId);
        announcement.setIsPinned(request.getIsPinned() != null ? request.getIsPinned() : false);
        announcement.setPostedBy("Admin");
        announcement.setImageUrl(request.getImageUrl());
        announcement.setPdfUrl(request.getPdfUrl());
        announcement.setTargetAudience(request.getTargetAudience());
        
        Announcement savedAnnouncement = announcementRepository.save(announcement);

        try {
            String targetAudience = request.getTargetAudience();
            String audienceId = (targetAudience == null || targetAudience.trim().isEmpty() || "All Students".equalsIgnoreCase(targetAudience)) ? organizationId : targetAudience;
            LMSNotificationEvent event = LMSNotificationEvent.builder()
                    .eventType("ANNOUNCEMENT_CREATED")
                    .referenceId(savedAnnouncement.getId())
                    .title("New Announcement")
                    .message("A new announcement has been posted: " + savedAnnouncement.getTitle())
                    .courseId(audienceId)
                    .redirectUrl("/student/community")
                    .createdAt(java.time.LocalDateTime.now())
                    .build();
            String eventJson = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("community-events", eventJson);
        } catch (Exception e) {
            System.err.println("Failed to send announcement Kafka event: " + e.getMessage());
        }

        return savedAnnouncement;
    }

    @Transactional(readOnly = true)
    public List<Announcement> getAnnouncements(String organizationId, String role, String userId) {
        List<Announcement> all = announcementRepository.findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(organizationId);
        
        if ("USER".equalsIgnoreCase(role)) {
            List<String> enrolledCourseIds = new ArrayList<>();
            try {
                List<EnrollmentResponse> enrollments = enrollmentClient.getUserEnrollments(Long.parseLong(userId));
                if (enrollments != null) {
                    for (EnrollmentResponse e : enrollments) {
                        if (e.getCourseId() != null) {
                            enrolledCourseIds.add(e.getCourseId());
                        }
                    }
                }
            } catch (Exception e) {
                System.err.println("Failed to fetch enrollments for user " + userId + ": " + e.getMessage());
            }

            return all.stream()
                .filter(a -> {
                    String aud = a.getTargetAudience();
                    if (aud == null || aud.trim().isEmpty() || "All Students".equalsIgnoreCase(aud)) {
                        return true;
                    }
                    return enrolledCourseIds.contains(aud);
                })
                .collect(Collectors.toList());
        }
        
        return all;
    }

    @Transactional
    public Announcement togglePin(Long id, String organizationId) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Announcement not found"));
        if (!a.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot modify announcement from another organization");
        }
        a.setIsPinned(!a.getIsPinned());
        Announcement savedAnnouncement = announcementRepository.save(a);

        if (savedAnnouncement.getIsPinned()) {
            try {
                String targetAudience = savedAnnouncement.getTargetAudience();
                String audienceId = (targetAudience == null || targetAudience.trim().isEmpty() || "All Students".equalsIgnoreCase(targetAudience)) ? organizationId : targetAudience;
                LMSNotificationEvent event = LMSNotificationEvent.builder()
                        .eventType("PINNED_MESSAGE")
                        .referenceId(savedAnnouncement.getId())
                        .title("Pinned Announcement")
                        .message("An announcement has been pinned: " + savedAnnouncement.getTitle())
                        .courseId(audienceId)
                        .redirectUrl("/student/community")
                        .createdAt(java.time.LocalDateTime.now())
                        .build();
                String eventJson = objectMapper.writeValueAsString(event);
                kafkaTemplate.send("community-events", eventJson);
            } catch (Exception e) {
                System.err.println("Failed to send pinned announcement Kafka event: " + e.getMessage());
            }
        }

        return savedAnnouncement;
    }

    @Transactional
    public void deleteAnnouncement(Long id, String organizationId) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Announcement not found"));
        if (!a.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot delete announcement from another organization");
        }
        announcementRepository.delete(a);
    }
}
