
package com.lms.storageservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.lms.storageservice.model.MediaFile;
import com.lms.storageservice.repository.MediaFileRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class CloudflareSyncService {

    @Autowired
    private MediaFileRepository mediaFileRepository;

    @Autowired
    private CloudflareService cloudflareService;

    // Sync all new uploads from Cloudflare Dashboard into DB
    public void syncDashboardUploads(String mediaType) {
        log.info("Starting sync for mediaType: {}", mediaType);

        try {
            JsonNode response = cloudflareService.listFilesFromCloudflare(mediaType);
            log.info("Cloudflare raw response: {}", response);

            if (response == null) {
                log.error("Cloudflare API response is null for mediaType: {}", mediaType);
                return;
            }

            //  Fix: Cloudflare wraps images inside "result.images"
            JsonNode itemsNode;
            if (mediaType.equalsIgnoreCase("image")) {
                itemsNode = response.path("result").path("images");
            } else {
                itemsNode = response.path("result");
            }

            if (itemsNode.isMissingNode() || !itemsNode.isArray()) {
                log.warn("No items found in Cloudflare response for mediaType: {}", mediaType);
                return;
            }

            log.info("Cloudflare API returned {} items for mediaType: {}", itemsNode.size(), mediaType);

            for (JsonNode fileNode : itemsNode) {
                String cloudflareId = null;
                String fileName = null;
                String url = null;

                if (mediaType.equalsIgnoreCase("image")) {
                    cloudflareId = fileNode.path("id").asText(null);
                    fileName = fileNode.path("filename").asText(null);
                    url = fileNode.has("variants") && fileNode.get("variants").size() > 0
                            ? fileNode.get("variants").get(0).asText()
                            : null;
                } else if (mediaType.equalsIgnoreCase("video")) {
                    cloudflareId = fileNode.path("uid").asText(null);
                    fileName = fileNode.path("meta").path("name").asText(null);
                    url = fileNode.path("playback").path("hls").asText(null);
                }

                if (cloudflareId == null || url == null) {
                    log.warn("Skipping file with missing data: id={}, filename={}, url={}", cloudflareId, fileName, url);
                    continue;
                }

                boolean exists = mediaFileRepository.existsByCloudflareId(cloudflareId);

                if (!exists) {
                    MediaFile file = new MediaFile();
                    file.setCloudflareId(cloudflareId);
                    file.setFileName(fileName);
                    file.setUrl(url);
                    file.setMediaType(mediaType);

                    mediaFileRepository.save(file);
                    log.info("Saved new file: id={}, name={}, url={}", cloudflareId, fileName, url);
                } else {
                    log.info("File already exists in DB, skipping: id={}, name={}", cloudflareId, fileName);
                }
            }

            log.info("Sync completed for mediaType: {}", mediaType);

        } catch (Exception e) {
            log.error("Failed to sync dashboard uploads for mediaType {}. Error: {}", mediaType, e.getMessage(), e);
            throw new RuntimeException("Failed to sync dashboard uploads: " + e.getMessage(), e);
        }
    }

//    @Scheduled(cron = "0 0 */12 * * *") // Runs every 12 hours
//    public void syncWithCloudflare() {
//        List<String> dbImageIds = mediaRepository.findAllImageCloudflareIds();
//        List<String> dbVideoIds = mediaRepository.findAllVideoCloudflareIds();
//
//        // Fetch from Cloudflare
//        JsonNode images = listFilesFromCloudflare("image");
//        JsonNode videos = listFilesFromCloudflare("video");
//
//        Set<String> cfImageIds = extractIds(images);
//        Set<String> cfVideoIds = extractIds(videos);
//
//        // Delete missing images from DB
//        dbImageIds.stream()
//                .filter(id -> !cfImageIds.contains(id))
//                .forEach(id -> mediaRepository.deleteByCloudflareId(id));
//
//        // Delete missing videos from DB
//        dbVideoIds.stream()
//                .filter(id -> !cfVideoIds.contains(id))
//                .forEach(id -> mediaRepository.deleteByCloudflareId(id));
//
//        log.info(" Sync complete. DB updated with Cloudflare deletions.");
//    }
//
//    private Set<String> extractIds(JsonNode node) {
//        Set<String> ids = new HashSet<>();
//        if (node != null && node.has("result")) {
//            node.get("result").forEach(item -> ids.add(item.get("id").asText()));
//        }
//        return ids;
//    }

}
