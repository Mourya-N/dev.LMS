
package com.lms.storageservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.lms.storageservice.client.AdminServiceClient;
import com.lms.storageservice.dto.CloudinaryUploadCompleteDTO;
import com.lms.storageservice.dto.OrgStorageStatsDTO;
import com.lms.storageservice.dto.StorageStatsDTO;
import com.lms.storageservice.dto.OrganizationDTO;
import com.lms.storageservice.model.MediaFile;
import com.lms.storageservice.model.OrgStorageLimit;
import com.lms.storageservice.repository.MediaFileRepository;
import com.lms.storageservice.repository.OrgStorageLimitRepository;
import com.lms.storageservice.service.CloudinaryService;
import com.lms.storageservice.service.CloudflareService;
import com.lms.storageservice.service.YouTubeUploadService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
public class StorageController {

    private final CloudflareService cloudflareService;
    private final CloudinaryService cloudinaryService;
    private final YouTubeUploadService youTubeUploadService;
    private final MediaFileRepository mediaFileRepository;
    private final AdminServiceClient adminServiceClient;
    private final OrgStorageLimitRepository orgStorageLimitRepository;

    @Value("${storage.total-limit-bytes:107374182400}") // Default 100 GB
    private Long totalLimitBytes;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file,  @RequestHeader("Authorization") String authorization) {
        try {
            MediaFile uploadedFile = cloudinaryService.uploadFile(file, authorization);
            return ResponseEntity.ok(uploadedFile);
        } catch (Exception e) {
            // Log the exception for debugging
            e.printStackTrace();

            // Return error message in response
            return ResponseEntity
                    .badRequest()
                    .body("File upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/{mediaType}/{cloudflareId}")
    public ResponseEntity<?> getFileDetails(
            @PathVariable String mediaType,
            @PathVariable String cloudflareId) {
        try {
            JsonNode details = cloudflareService.getFileDetailsFromCloudflare(cloudflareId, mediaType);
            return ResponseEntity.ok(details);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("File upload failed: " + e.getMessage());
        }
    }

    @DeleteMapping("/delete/{mediaType}/{cloudflareId}")
    public ResponseEntity<String> deleteMedia(
            @PathVariable String mediaType,
            @PathVariable String cloudflareId) {
        try {
            boolean deleted = cloudflareService.deleteFile(mediaType, cloudflareId);

            if (deleted) {
                mediaFileRepository.findByCloudflareId(cloudflareId).ifPresent(mediaFileRepository::delete);
                return ResponseEntity.ok("File deleted successfully from Cloudflare & DB");
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Failed to delete from Cloudflare");
            }
        } catch (Exception e) {
            e.printStackTrace(); // log exact error
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting file: " + e.getMessage());
        }
    }

    @DeleteMapping("/cloudinary/{id}")
    public ResponseEntity<?> deleteCloudinaryMedia(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authorization) {
        try {
            java.util.Optional<MediaFile> opt = mediaFileRepository.findById(id);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "File not found in database"));
            }
            MediaFile file = opt.get();
            
            String result = cloudinaryService.deleteFile(file.getMediaType(), file.getCloudflareId());
            
            if ("ok".equalsIgnoreCase(result) || "not found".equalsIgnoreCase(result)) {
                mediaFileRepository.delete(file);
                return ResponseEntity.ok(Map.of("message", "File deleted permanently"));
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "Failed to delete from Cloudinary: " + result));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error deleting file: " + e.getMessage()));
        }
    }

//    @PostMapping("/direct-upload")
//    public ResponseEntity<Map<String, Object>> createDirectUpload() {
//        try {
//            Map<String, Object> response = cloudflareService.createDirectUpload();
//            return ResponseEntity.ok(response);
//        } catch (Exception e) {
//            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
//        }
//    }
//
    @PostMapping("/direct-upload")
    public ResponseEntity<MediaFile> createDirectUpload(
            @RequestParam String fileName,
            @RequestParam String mediaType,
            @RequestHeader("Authorization") String authorization) {

        MediaFile savedFile = cloudflareService.createDirectUpload(fileName, mediaType, authorization);
        return ResponseEntity.ok(savedFile);
    }

    @PostMapping("/cloudinary/video/signature")
    public ResponseEntity<Map<String, Object>> createCloudinaryVideoSignature(
            @RequestHeader("Authorization") String authorization) {
        return ResponseEntity.ok(cloudinaryService.createUploadSignature("video", authorization));
    }

    @PostMapping("/cloudinary/complete-video")
    public ResponseEntity<MediaFile> completeCloudinaryVideoUpload(
            @RequestHeader("Authorization") String authorization,
            @RequestBody CloudinaryUploadCompleteDTO dto) {
        MediaFile saved = cloudinaryService.saveUploadedMetadata(
                authorization,
                dto.getFileName(),
                dto.getPublicId(),
                dto.getSecureUrl(),
                dto.getMediaType(),
                dto.getCourseId(),
                dto.getFileSize(),
                dto.getCourseTag(),
                dto.getSubjectTag(),
                dto.getTopicTag()
        );
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/cloudinary/signature")
    public ResponseEntity<Map<String, Object>> createCloudinarySignature(
            @RequestParam(value = "resourceType", required = false) String resourceType,
            @RequestHeader("Authorization") String authorization) {
        return ResponseEntity.ok(cloudinaryService.createUploadSignature(resourceType, authorization));
    }

    @PostMapping("/cloudinary/complete")
    public ResponseEntity<MediaFile> completeCloudinaryUpload(
            @RequestHeader("Authorization") String authorization,
            @RequestBody CloudinaryUploadCompleteDTO dto) {
        MediaFile saved = cloudinaryService.saveUploadedMetadata(
                authorization,
                dto.getFileName(),
                dto.getPublicId(),
                dto.getSecureUrl(),
                dto.getMediaType(),
                dto.getCourseId(),
                dto.getFileSize(),
                dto.getCourseTag(),
                dto.getSubjectTag(),
                dto.getTopicTag()
        );
        return ResponseEntity.ok(saved);
    }

    @PostMapping(value = "/youtube/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadVideoToYouTube(
            @RequestHeader("Authorization") String authorization,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "privacyStatus", required = false) String privacyStatus,
            @RequestParam(value = "tags", required = false) String tags
    ) {
        try {
            return ResponseEntity.ok(
                    youTubeUploadService.uploadVideo(authorization, file, title, description, privacyStatus, tags)
            );
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("message", "YouTube upload failed"));
        }
    }

    // Get only Images by orgId
    @GetMapping("/org/{orgId}/images")
    public List<MediaFile> getAllImagesByOrgId(@PathVariable String orgId) {
        return cloudflareService.getAllImagesByOrgId(orgId);
    }

    // Get only Videos by orgId
    @GetMapping("/org/{orgId}/videos")
    public List<MediaFile> getAllVideosByOrgId(
            @PathVariable String orgId,
            @RequestParam(value = "courseTag", required = false) String courseTag,
            @RequestParam(value = "subjectTag", required = false) String subjectTag,
            @RequestParam(value = "topicTag", required = false) String topicTag,
            @RequestParam(value = "search", required = false) String search) {

        String cleanCourseTag = (courseTag != null && !courseTag.strip().isEmpty()) ? courseTag.strip() : null;
        String cleanSubjectTag = (subjectTag != null && !subjectTag.strip().isEmpty()) ? subjectTag.strip() : null;
        String cleanTopicTag = (topicTag != null && !topicTag.strip().isEmpty()) ? topicTag.strip() : null;
        String cleanSearch = (search != null && !search.strip().isEmpty()) ? search.strip() : null;

        if (cleanCourseTag != null || cleanSubjectTag != null || cleanTopicTag != null || cleanSearch != null) {
            return mediaFileRepository.searchVideos(orgId, cleanCourseTag, cleanSubjectTag, cleanTopicTag, cleanSearch);
        }
        return cloudflareService.getAllVideosByOrgId(orgId);
    }

    // Get only Raw files by orgId
    @GetMapping("/org/{orgId}/raw")
    public List<MediaFile> getAllRawByOrgId(@PathVariable String orgId) {
        return mediaFileRepository.findByOrganizationIdAndMediaType(orgId, "RAW");
    }

    // Get Course Videos
    @GetMapping("/course/{courseId}/videos")
    public List<MediaFile> getCourseVideos(@PathVariable String courseId) {
        return mediaFileRepository.findByCourseIdAndMediaType(courseId, "VIDEO");
    }

    // Get Course Images
    @GetMapping("/course/{courseId}/images")
    public List<MediaFile> getCourseImages(@PathVariable String courseId) {
        return mediaFileRepository.findByCourseIdAndMediaType(courseId, "IMAGE");
    }

    // Get Course Raw files (Documents)
    @GetMapping("/course/{courseId}/raw")
    public List<MediaFile> getCourseRawFiles(@PathVariable String courseId) {
        return mediaFileRepository.findByCourseIdAndMediaType(courseId, "RAW");
    }

    @GetMapping("/test")
    public ResponseEntity<String> ping() {
        return ResponseEntity.ok("storage Service is reachable via Gateway!");
    }

    @GetMapping("/debug-headers")
    public Map<String, String> debugHeaders(HttpServletRequest request) {
        Map<String, String> map = new HashMap<>();
        Collections.list(request.getHeaderNames())
                .forEach(name -> map.put(name, request.getHeader(name)));
        return map;
    }

    @GetMapping("/stats")
    public ResponseEntity<StorageStatsDTO> getGlobalStats(@RequestHeader("Authorization") String token) {
        List<OrganizationDTO> orgs = adminServiceClient.getAllOrganizations(token);
        long totalWebsiteLimit = getEffectiveTotalWebsiteLimit();

        // Dynamically initialize limits for any unconfigured organizations
        List<OrgStorageLimit> allLimits = orgStorageLimitRepository.findAll();
        Map<String, OrgStorageLimit> limitMap = new HashMap<>();
        for (OrgStorageLimit l : allLimits) {
            limitMap.put(l.getOrganizationId(), l);
        }

        List<OrganizationDTO> unconfiguredOrgs = new java.util.ArrayList<>();
        for (OrganizationDTO org : orgs) {
            if (!limitMap.containsKey(org.getId())) {
                unconfiguredOrgs.add(org);
            }
        }

        if (!unconfiguredOrgs.isEmpty()) {
            long sumOfConfigured = 0L;
            for (OrgStorageLimit l : allLimits) {
                boolean existsInOrgs = false;
                for (OrganizationDTO org : orgs) {
                    if (org.getId().equals(l.getOrganizationId())) {
                        existsInOrgs = true;
                        break;
                    }
                }
                if (existsInOrgs) {
                    sumOfConfigured += l.getAllocatedSize();
                }
            }

            long remainingSpace = totalWebsiteLimit - sumOfConfigured;
            long defaultLimit = 0L;
            if (remainingSpace > 0) {
                defaultLimit = remainingSpace / unconfiguredOrgs.size();
            }

            for (OrganizationDTO org : unconfiguredOrgs) {
                OrgStorageLimit newLimit = OrgStorageLimit.builder()
                        .organizationId(org.getId())
                        .allocatedSize(defaultLimit)
                        .build();
                orgStorageLimitRepository.save(newLimit);
                limitMap.put(org.getId(), newLimit);
            }
        }

        List<OrgStorageStatsDTO> orgStats = orgs.stream().map(org -> {
            List<MediaFile> files = mediaFileRepository.findByOrganizationId(org.getId());
            
            long consumed = cloudinaryService.getOrgRealTimeStorageFromCloudinary(org.getId());
            if (consumed < 0) {
                consumed = files.stream()
                        .mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0L)
                        .sum();
            }

            long allocated = orgStorageLimitRepository.findByOrganizationId(org.getId())
                    .map(OrgStorageLimit::getAllocatedSize)
                    .orElse(0L); // Already saved in DB above

            return OrgStorageStatsDTO.builder()
                    .organizationId(org.getId())
                    .organizationName(org.getName())
                    .allocatedSize(allocated)
                    .consumedSize(consumed)
                    .build();
        }).toList();

        long totalConsumed = orgStats.stream().mapToLong(OrgStorageStatsDTO::getConsumedSize).sum();

        long totalVideoSize = mediaFileRepository.findByMediaType("VIDEO").stream()
                .mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0L)
                .sum();
        long totalImageSize = mediaFileRepository.findByMediaType("IMAGE").stream()
                .mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0L)
                .sum();
        long totalRawSize = mediaFileRepository.findByMediaType("RAW").stream()
                .mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0L)
                .sum();

        return ResponseEntity.ok(StorageStatsDTO.builder()
                .totalLimit(totalWebsiteLimit)
                .totalConsumed(totalConsumed)
                .totalVideoSize(totalVideoSize)
                .totalImageSize(totalImageSize)
                .totalRawSize(totalRawSize)
                .organizations(orgStats)
                .build());
    }

    @GetMapping("/org/{orgId}/stats")
    public ResponseEntity<Map<String, Object>> getOrgStats(@PathVariable String orgId) {
        List<MediaFile> files = mediaFileRepository.findByOrganizationId(orgId);
        
        long consumed = cloudinaryService.getOrgRealTimeStorageFromCloudinary(orgId);
        if (consumed < 0) {
            consumed = files.stream()
                    .mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0L)
                    .sum();
        }

        long allocated = orgStorageLimitRepository.findByOrganizationId(orgId)
                .map(OrgStorageLimit::getAllocatedSize)
                .orElseGet(() -> {
                    long totalWebsiteLimit = getEffectiveTotalWebsiteLimit();
                    return totalWebsiteLimit / 10;
                });

        long videoCount = files.stream()
                .filter(f -> "VIDEO".equalsIgnoreCase(f.getMediaType()))
                .count();
        long imageCount = files.stream()
                .filter(f -> "IMAGE".equalsIgnoreCase(f.getMediaType()))
                .count();

        Map<String, Object> response = new HashMap<>();
        response.put("organizationId", orgId);
        response.put("allocatedSize", allocated);
        response.put("consumedSize", consumed);
        response.put("videoCount", videoCount);
        response.put("imageCount", imageCount);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/org/{orgId}/limit")
    public ResponseEntity<?> updateOrgStorageLimit(
            @PathVariable String orgId,
            @RequestParam("limit") Long limit,
            @RequestHeader("Authorization") String token) {
        
        long totalWebsiteLimit = getEffectiveTotalWebsiteLimit();
        
        long sumOfOthers = 0L;
        try {
            List<OrganizationDTO> orgs = adminServiceClient.getAllOrganizations(token);
            List<String> otherOrgIds = orgs.stream()
                    .map(OrganizationDTO::getId)
                    .filter(id -> !id.equals(orgId))
                    .toList();
            
            // Calculate sum of configured other orgs
            long sumOfConfiguredOthers = orgStorageLimitRepository.findAll().stream()
                    .filter(l -> otherOrgIds.contains(l.getOrganizationId()))
                    .mapToLong(OrgStorageLimit::getAllocatedSize)
                    .sum();
            
            // Find all other unconfigured orgs
            long totalConfiguredCount = orgStorageLimitRepository.findAll().stream()
                    .filter(l -> orgs.stream().anyMatch(o -> o.getId().equals(l.getOrganizationId())))
                    .count();
            
            boolean currentOrgConfigured = orgStorageLimitRepository.findByOrganizationId(orgId).isPresent();
            long totalConfiguredOthersCount = totalConfiguredCount - (currentOrgConfigured ? 1 : 0);
            long totalUnconfiguredOthersCount = otherOrgIds.size() - totalConfiguredOthersCount;
            
            // Dynamic default for other unconfigured orgs
            long defaultLimitForUnconfigured = 0L;
            long configuredTotalIncludingNew = sumOfConfiguredOthers + limit;
            long totalUnconfiguredCount = orgs.size() - (totalConfiguredOthersCount + 1);
            
            if (totalUnconfiguredCount > 0) {
                long remainingSpace = totalWebsiteLimit - configuredTotalIncludingNew;
                if (remainingSpace > 0) {
                    defaultLimitForUnconfigured = remainingSpace / totalUnconfiguredCount;
                }
            }
            
            sumOfOthers = sumOfConfiguredOthers + (totalUnconfiguredOthersCount * defaultLimitForUnconfigured);
            
        } catch (Exception e) {
            // Fallback: sum from database repository directly
            sumOfOthers = orgStorageLimitRepository.findAll().stream()
                    .filter(l -> !l.getOrganizationId().equals(orgId))
                    .mapToLong(OrgStorageLimit::getAllocatedSize)
                    .sum();
        }
        
        if (sumOfOthers + limit > totalWebsiteLimit) {
            String errorMsg = String.format(
                "Cannot update storage limit. The total allocated storage across all organizations (%s) would exceed the Cloudinary plan limit of %s.",
                formatBytesToGB(sumOfOthers + limit),
                formatBytesToGB(totalWebsiteLimit)
            );
            return ResponseEntity.badRequest().body(Map.of("error", errorMsg));
        }

        OrgStorageLimit orgLimit = orgStorageLimitRepository.findByOrganizationId(orgId)
                .orElse(OrgStorageLimit.builder().organizationId(orgId).build());
        
        orgLimit.setAllocatedSize(limit);
        orgStorageLimitRepository.save(orgLimit);
        
        return ResponseEntity.ok(Map.of(
                "message", "Storage limit updated successfully",
                "allocatedSize", limit
        ));
    }

    private long getEffectiveTotalWebsiteLimit() {
        try {
            Map<String, Object> usage = cloudinaryService.getCloudinaryUsage();
            if (usage != null && usage.containsKey("storage")) {
                Map<String, Object> storage = (Map<String, Object>) usage.get("storage");
                if (storage != null && storage.containsKey("limit")) {
                    long limit = ((Number) storage.get("limit")).longValue();
                    if (limit > 0) {
                        return limit;
                    }
                }
            }
            if (usage != null && usage.containsKey("credits")) {
                Map<String, Object> credits = (Map<String, Object>) usage.get("credits");
                if (credits != null && credits.containsKey("limit")) {
                    double limit = ((Number) credits.get("limit")).doubleValue();
                    if (limit > 0) {
                        return (long) (limit * 1024 * 1024 * 1024);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch Cloudinary usage for total validation: " + e.getMessage());
        }
        return totalLimitBytes != null ? totalLimitBytes : 107374182400L;
    }

    private String formatBytesToGB(long bytes) {
        return String.format("%.2f GB", bytes / (1024.0 * 1024.0 * 1024.0));
    }

    @GetMapping("/cloudinary/usage")
    public ResponseEntity<?> getCloudinaryUsage() {
        try {
            Map<String, Object> usage = cloudinaryService.getCloudinaryUsage();
            return ResponseEntity.ok(usage);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

}
