package com.lms.progressservice.service;

import com.lms.progressservice.client.CertificateClient;
import com.lms.progressservice.client.ContentClient;
import com.lms.progressservice.dto.ContentResponseDto;
import com.lms.progressservice.dto.ProgressDTO;
import com.lms.progressservice.dto.ProgressResponse;
import com.lms.progressservice.dto.VideoProgressRequest;
import com.lms.progressservice.exception.ProgressException;
import com.lms.progressservice.model.Progress;
import com.lms.progressservice.model.VideoProgress;
import com.lms.progressservice.repository.ProgressRepository;
import com.lms.progressservice.repository.VideoProgressRepository;
import feign.FeignException;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.lms.progressservice.client.AssignmentClient;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProgressService {

    private final ProgressRepository progressRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final ContentClient contentClient;
    private final CertificateClient certificateClient;
    private final AssignmentClient assignmentClient;

    public ProgressResponse updateProgress(Long userId, String courseId, String contentId, boolean shouldAutoCompleteVideo) {
        log.info("Entered updateProgress");

        List<ContentResponseDto> allModuleIds;
        try {
            // 1. Get all content IDs (modules) of the course
            allModuleIds = contentClient.getContentsByCourse(courseId);
        }
        catch (FeignException.NotFound ex) {
            throw new ProgressException("Course content not found for courseId: " + courseId);
        } catch (FeignException ex) {
            throw new ProgressException("Failed to fetch course content. Reason: " + ex.getMessage());
        }

        int totalModules = allModuleIds.size();
        log.info("totalModules : {}", totalModules);

        if (totalModules == 0)
            throw new ProgressException("No content found for the course: " + courseId);

        Set<String> currentModuleIds = new HashSet<>();
        for (ContentResponseDto dto : allModuleIds) {
            currentModuleIds.add(dto.getId());
        }

        // Auto-complete VideoProgress status in DB if flagged (direct completion)
        if (shouldAutoCompleteVideo) {
            try {
                VideoProgress videoProgress = videoProgressRepository
                        .findByUserIdAndContentId(userId, contentId)
                        .orElseGet(() -> VideoProgress.builder()
                                .userId(userId)
                                .courseId(courseId)
                                .contentId(contentId)
                                .maxTimeWatched(0.0)
                                .duration(0.0)
                                .watchedPercentage(0.0)
                                .completed(false)
                                .build());

                videoProgress.setCompleted(true);
                if (videoProgress.getDuration() > 0) {
                    videoProgress.setMaxTimeWatched(videoProgress.getDuration());
                }
                videoProgress.setWatchedPercentage(100.0);
                videoProgressRepository.save(videoProgress);
            } catch (Exception e) {
                log.warn("Failed to auto-complete video progress in updateProgress: {}", e.getMessage());
            }
        }

        // 2. Check if the progress record already exists
        Optional<Progress> optionalProgress = progressRepository.findFirstByUserIdAndCourseId(userId, courseId);

        Progress progress;
        if (optionalProgress.isPresent()) {
            progress = optionalProgress.get();
            Set<String> completedModules = new HashSet<>(progress.getCompletedModuleIds() != null ? progress.getCompletedModuleIds() : Collections.emptyList());

            // Clean up any module IDs that are no longer part of the course
            completedModules.retainAll(currentModuleIds);

            // 3. Update if the contentId is not already marked as completed
            if (currentModuleIds.contains(contentId) && !completedModules.contains(contentId)) {
                completedModules.add(contentId);
                log.info("successfully added");
            }
            progress.setCompletedModuleIds(new ArrayList<>(completedModules));

        } else {
            // First time watching any module
            progress = new Progress();
            progress.setUserId(userId);
            progress.setCourseId(courseId);
            progress.setContentId(contentId);

            List<String> initialCompleted = new ArrayList<>();
            if (currentModuleIds.contains(contentId)) {
                initialCompleted.add(contentId);
            }
            progress.setCompletedModuleIds(initialCompleted);
            log.info("successfully added new watching");
        }

        // Prepare response
        int completedModules = progress.getCompletedModuleIds().size();
        int percentageCompleted = (int) (((double) completedModules / totalModules) * 100);

        progress.setCompletedModules(completedModules);
        progress.setTotalModules(totalModules);
        progress.setPercentageCompleted(percentageCompleted);
        progress.setCompleted(percentageCompleted == 100);

        // Save updated progress
        progressRepository.save(progress);

        log.info("completedModules :{} percentageCompleted: {}",completedModules,percentageCompleted);

        ProgressResponse response= new ProgressResponse(userId, courseId, completedModules, totalModules, percentageCompleted);

        return response;
    }

    private Progress recalculateAndUpdateProgress(Progress progress) {
        if (progress == null) {
            return null;
        }

        List<ContentResponseDto> allModules;
        try {
            allModules = contentClient.getContentsByCourse(progress.getCourseId());
        } catch (Exception e) {
            log.error("Failed to fetch current contents for courseId {} during dynamic progress update: {}",
                    progress.getCourseId(), e.getMessage());
            return progress;
        }

        if (allModules == null || allModules.isEmpty()) {
            return progress;
        }

        int currentTotalModules = allModules.size();
        Set<String> currentModuleIds = new HashSet<>();
        for (ContentResponseDto dto : allModules) {
            currentModuleIds.add(dto.getId());
        }

        // Fetch assignment statuses for this user and course
        Map<String, Map<String, Boolean>> assignmentStatuses = new HashMap<>();
        try {
            ResponseEntity<Map<String, Map<String, Boolean>>> response = 
                    assignmentClient.getAssignmentStatusByCourse(String.valueOf(progress.getUserId()), progress.getCourseId());
            if (response.getBody() != null) {
                assignmentStatuses = response.getBody();
            }
        } catch (Exception e) {
            log.warn("Failed to fetch assignment statuses for user {} course {}: {}", 
                    progress.getUserId(), progress.getCourseId(), e.getMessage());
        }

        // Calculate progress for each module
        double totalProgressSum = 0.0;
        Set<String> computedCompletedModuleIds = new HashSet<>();

        for (ContentResponseDto dto : allModules) {
            String mId = dto.getId();

            // 1. Get video status
            boolean videoCompleted = videoProgressRepository.findByUserIdAndContentId(progress.getUserId(), mId)
                    .map(VideoProgress::isCompleted)
                    .orElse(false);

            if (progress.getCompletedModuleIds() != null && progress.getCompletedModuleIds().contains(mId)) {
                videoCompleted = true;
            }

            double watchedPct = videoProgressRepository.findByUserIdAndContentId(progress.getUserId(), mId)
                    .map(VideoProgress::getWatchedPercentage)
                    .orElse(0.0);
            if (videoCompleted) {
                watchedPct = 100.0;
            }

            // 2. Get assignment status
            boolean hasAssignment = false;
            boolean assignmentCompleted = false;
            Map<String, Boolean> assignInfo = assignmentStatuses.get(mId);
            if (assignInfo != null) {
                hasAssignment = Boolean.TRUE.equals(assignInfo.get("hasAssignment"));
                assignmentCompleted = Boolean.TRUE.equals(assignInfo.get("completed"));
            }

            // 3. Compute progress for this content
            double contentProgress = 0.0;
            if (hasAssignment) {
                // If assignment exists: video counts as 50%, assignment as 50%
                contentProgress = (watchedPct * 0.5) + (assignmentCompleted ? 50.0 : 0.0);
            } else {
                // If no assignment: video counts as 100%
                contentProgress = watchedPct;
            }

            totalProgressSum += contentProgress;

            // Mark module as fully completed only if videoCompleted and (no assignment or assignmentCompleted)
            boolean moduleCompleted = videoCompleted && (!hasAssignment || assignmentCompleted);
            if (moduleCompleted) {
                computedCompletedModuleIds.add(mId);
            }
        }

        int completedCount = computedCompletedModuleIds.size();
        int newPercentage = (int) Math.round(totalProgressSum / currentTotalModules);
        newPercentage = Math.min(Math.max(newPercentage, 0), 100);

        List<String> oldCompletedIds = progress.getCompletedModuleIds();
        if (oldCompletedIds == null) {
            oldCompletedIds = new ArrayList<>();
        }

        boolean isChanged = progress.getTotalModules() != currentTotalModules
                || progress.getCompletedModules() != completedCount
                || progress.getPercentageCompleted() != newPercentage
                || !new HashSet<>(oldCompletedIds).equals(computedCompletedModuleIds);

        if (isChanged) {
            log.info("Dynamic progress recalculation for user {} course {}: total modules {} -> {}, completed modules {} -> {}, percentage {}% -> {}",
                    progress.getUserId(), progress.getCourseId(),
                    progress.getTotalModules(), currentTotalModules,
                    progress.getCompletedModules(), completedCount,
                    progress.getPercentageCompleted(), newPercentage);

            progress.setCompletedModuleIds(new ArrayList<>(computedCompletedModuleIds));
            progress.setTotalModules(currentTotalModules);
            progress.setCompletedModules(completedCount);
            progress.setPercentageCompleted(newPercentage);
            progress.setCompleted(newPercentage == 100);

            progressRepository.save(progress);
        }

        return progress;
    }

    public ResponseEntity<?> getCertificateIfEligible(Long userId, String courseId) {
        Optional<Progress> optionalProgress = progressRepository.findFirstByUserIdAndCourseId(userId, courseId);

        Progress progress;
        if (optionalProgress.isEmpty()) {
            progress = new Progress();
            progress.setUserId(userId);
            progress.setCourseId(courseId);
            progress.setPercentageCompleted(0);
        } else {
            progress = optionalProgress.get();
            progress = recalculateAndUpdateProgress(progress);
        }

        log.info("Calling certificate-service Feign client for userId: {}, courseId: {}...", userId, courseId);
        try {
            ResponseEntity<?> response1 = certificateClient.getCertificate(userId, courseId);

            progress.setCertificateGenerated(true);
            progressRepository.save(progress);

            log.info("Certificate request/generation success");
            return ResponseEntity.ok(response1.getBody());
        } catch (FeignException.NotFound ex) {
            throw new ProgressException("Certificate endpoint not found for courseId: " + courseId);
        } catch (FeignException ex) {
            throw new ProgressException("Failed to call certificate service. Reason: " + ex.getMessage());
        } catch (Exception e) {
            log.error("Certificate generation/request failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Certificate generation/request failed. Please try again later.");
        }
    }

    public List<Progress> getUserCourseProgress(Long userId, String courseId) {
        List<Progress> list = progressRepository.findByUserIdAndCourseId(userId, courseId);
        if (list == null || list.isEmpty()) {
            log.info("Initializing progress record for user {} and course {}", userId, courseId);
            try {
                List<ContentResponseDto> allModules = contentClient.getContentsByCourse(courseId);
                if (allModules != null && !allModules.isEmpty()) {
                    Progress progress = new Progress();
                    progress.setUserId(userId);
                    progress.setCourseId(courseId);
                    progress.setContentId("");
                    progress.setCompletedModuleIds(new ArrayList<>());
                    progress = progressRepository.save(progress);
                    
                    progress = recalculateAndUpdateProgress(progress);
                    return Collections.singletonList(progress);
                }
            } catch (Exception e) {
                log.error("Failed to initialize progress record: {}", e.getMessage());
            }
            return Collections.emptyList();
        }
        
        for (Progress p : list) {
            recalculateAndUpdateProgress(p);
        }
        return list;
    }

    public ProgressDTO getProgress(Long userId, String courseId) {
        Optional<Progress> optionalProgress = progressRepository.findFirstByUserIdAndCourseId(userId, courseId);
        int percentage = 0;
        if (optionalProgress.isPresent()) {
            Progress progress = optionalProgress.get();
            progress = recalculateAndUpdateProgress(progress);
            percentage = progress.getPercentageCompleted();
        } else {
            log.info("Initializing progress record in getProgress for user {} and course {}", userId, courseId);
            try {
                List<ContentResponseDto> allModules = contentClient.getContentsByCourse(courseId);
                if (allModules != null && !allModules.isEmpty()) {
                    Progress progress = new Progress();
                    progress.setUserId(userId);
                    progress.setCourseId(courseId);
                    progress.setContentId("");
                    progress.setCompletedModuleIds(new ArrayList<>());
                    progress = progressRepository.save(progress);
                    
                    progress = recalculateAndUpdateProgress(progress);
                    percentage = progress.getPercentageCompleted();
                }
            } catch (Exception e) {
                log.error("Failed to initialize progress record in getProgress: {}", e.getMessage());
            }
        }
        return ProgressDTO.builder()
                .userId(userId)
                .courseId(courseId)
                .completionPercentage(percentage)
                .build();
    }


    public Map<String, Object> getUserCourseProgress(Long userId) {
        List<Progress> progressList = progressRepository.findByUserId(userId);
        if (progressList != null) {
            for (Progress p : progressList) {
                recalculateAndUpdateProgress(p);
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("progress", progressList);

        return response;
    }

    public VideoProgress updateVideoProgress(VideoProgressRequest request) {
        log.info("Updating video progress for user {} content {}", request.getUserId(), request.getContentId());
        
        VideoProgress saved = null;
        int attempts = 0;
        while (attempts < 2) {
            attempts++;
            try {
                VideoProgress videoProgress = videoProgressRepository
                        .findByUserIdAndContentId(request.getUserId(), request.getContentId())
                        .orElseGet(() -> VideoProgress.builder()
                                .userId(request.getUserId())
                                .courseId(request.getCourseId())
                                .contentId(request.getContentId())
                                .maxTimeWatched(0.0)
                                .duration(request.getDuration())
                                .watchedPercentage(0.0)
                                .completed(false)
                                .build());

                if (request.getDuration() > 0) {
                    videoProgress.setDuration(request.getDuration());
                }

                if (request.getCourseId() != null) {
                    videoProgress.setCourseId(request.getCourseId());
                }

                double currentTime = request.getCurrentTime();
                double maxTimeWatched = videoProgress.getMaxTimeWatched();
                
                if (currentTime > maxTimeWatched) {
                    double timeDiff = currentTime - maxTimeWatched;
                    
                    double maxAllowedIncrement = 25.0;
                    if (videoProgress.getUpdatedAt() != null) {
                        long secondsElapsed = java.time.Duration.between(videoProgress.getUpdatedAt(), java.time.Instant.now()).getSeconds();
                        maxAllowedIncrement = Math.max(25.0, (double) secondsElapsed + 5.0);
                    }
                    
                    if (timeDiff <= maxAllowedIncrement) {
                        videoProgress.setMaxTimeWatched(currentTime);
                    } else {
                        videoProgress.setMaxTimeWatched(maxTimeWatched + maxAllowedIncrement);
                        log.warn("Forward skip detected for user {} on content {}. Capped jump from {} to {} by {}",
                                request.getUserId(), request.getContentId(), maxTimeWatched, currentTime, maxAllowedIncrement);
                    }
                }

                if (videoProgress.getDuration() > 0) {
                    double percentage = (videoProgress.getMaxTimeWatched() / videoProgress.getDuration()) * 100.0;
                    videoProgress.setWatchedPercentage(Math.min(percentage, 100.0));
                }

                boolean previouslyCompleted = videoProgress.isCompleted();
                if (videoProgress.getWatchedPercentage() >= 90.0) {
                    videoProgress.setCompleted(true);
                }

                saved = videoProgressRepository.saveAndFlush(videoProgress);

                // Update overall progress in DB to reflect gradual progress!
                try {
                    this.updateProgress(request.getUserId(), request.getCourseId(), request.getContentId(), false);
                } catch (Exception e) {
                    log.error("Failed to auto-update course progress: {}", e.getMessage());
                }
                break; // Break loop on successful save
            } catch (org.springframework.dao.DataIntegrityViolationException | org.hibernate.exception.ConstraintViolationException e) {
                log.warn("Constraint violation or duplicate key during video progress update (attempt {}/2): {}", attempts, e.getMessage());
                if (attempts >= 2) {
                    throw e; // rethrow if all attempts failed
                }
            }
        }

        return saved;
    }

    public boolean isVideoCompleted(Long userId, String contentId) {
        return videoProgressRepository.findByUserIdAndContentId(userId, contentId)
                .map(VideoProgress::isCompleted)
                .orElse(false);
    }

    public List<VideoProgress> getVideoProgressByCourse(Long userId, String courseId) {
        return videoProgressRepository.findByUserIdAndCourseId(userId, courseId);
    }

}
