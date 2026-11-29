
package com.lms.storageservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.storageservice.model.MediaFile;
import com.lms.storageservice.repository.MediaFileRepository;
import com.lms.storageservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tomcat.util.http.parser.Authorization;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudflareService {

    @Value("${cloudflare.api-token}")
    private String apiToken;

    @Value("${cloudflare.account-id}")
    private String accountId;

    @Value("${cloudflare.images-base-url}")
    private String imagesBaseUrl;

    @Value("${cloudflare.stream-base-url}")
    private String streamBaseUrl;


    private final MediaFileRepository mediaFileRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final JwtUtil jwtUtil;
    private final CloudinaryService cloudinaryService;

    // Upload entry point
    public MediaFile uploadFile(MultipartFile file, String authorization) throws IOException {
        String contentType = Objects.requireNonNull(file.getContentType());
        log.info("Uploading file: {} (content type: {})", file.getOriginalFilename(), contentType);
        String organizationId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        log.info("orgid is {}", organizationId);
        
        if (contentType.startsWith("image/")) {
            try {
                return uploadImage(file, organizationId);
            } catch (Exception e) {
                log.warn("Cloudflare image upload failed, falling back to Cloudinary. Error: {}", e.getMessage());
                return cloudinaryService.uploadFile(file, authorization);
            }
        } else if (contentType.startsWith("video/")) {
            try {
                return uploadVideo(file, organizationId);
            } catch (Exception e) {
                log.warn("Cloudflare video upload failed, falling back to Cloudinary. Error: {}", e.getMessage());
                return cloudinaryService.uploadFile(file, authorization);
            }
        } else {
            log.info("Non-media file type {} detected. Uploading directly to Cloudinary...", contentType);
            return cloudinaryService.uploadFile(file, authorization);
        }
    }

    // === Upload Image ===
    private MediaFile uploadImage(MultipartFile file, String organizationId) throws IOException {
        log.debug("Uploading image to Cloudflare Images...");

        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/images/v1";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new MultipartInputStreamFileResource(file.getInputStream(), file.getOriginalFilename()));

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, String.class);

        log.info("Cloudflare Images response: {}", response.getBody());

        JsonNode json = objectMapper.readTree(response.getBody());

        if (!json.path("success").asBoolean(false)) {
            String errorMsg = json.path("errors").toString();
            throw new RuntimeException("Cloudflare image upload failed: " + errorMsg);
        }

        String imageId = json.path("result").path("id").asText();
        String imageUrl = json.path("result").path("variants").get(0).asText();

        MediaFile mediaFile = MediaFile.builder()
                .fileName(file.getOriginalFilename())
                .cloudflareId(imageId)
                .url(imageUrl)
                .mediaType("IMAGE")
                .organizationId(organizationId)
                .fileSize(file.getSize())
                .build();

        return mediaFileRepository.save(mediaFile);
    }

    // === Upload Video ===
    private MediaFile uploadVideo(MultipartFile file, String organizationId) throws IOException {
        log.debug("Uploading video to Cloudflare Stream...");

        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new MultipartInputStreamFileResource(file.getInputStream(), file.getOriginalFilename()));

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, String.class);

        log.info("Cloudflare Stream response: {}", response.getBody());

        JsonNode json = objectMapper.readTree(response.getBody());

        if (!json.path("success").asBoolean(false)) {
            String errorMsg = json.path("errors").toString();
            throw new RuntimeException("Cloudflare video upload failed: " + errorMsg);
        }

        String videoId = json.path("result").path("uid").asText();
        String videoUrl = "https://watch.cloudflarestream.com/" + videoId;

        MediaFile mediaFile = MediaFile.builder()
                .fileName(file.getOriginalFilename())
                .cloudflareId(videoId)
                .url(videoUrl)
                .mediaType("VIDEO")
                .organizationId(organizationId)
                .fileSize(file.getSize())
                .build();

        return mediaFileRepository.save(mediaFile);
    }

    // === Helper Resource for MultipartFile ===
    private static class MultipartInputStreamFileResource extends InputStreamResource {
        private final String filename;

        MultipartInputStreamFileResource(InputStream inputStream, String filename) {
            super(inputStream);
            this.filename = filename;
        }

        @Override
        public String getFilename() {
            return this.filename;
        }

        @Override
        public long contentLength() {
            return -1; // we don’t know length in advance
        }
    }

    public JsonNode getFileDetailsFromCloudflare(String cloudflareId, String mediaType) {
        String url;
        if ("IMAGE".equalsIgnoreCase(mediaType)) {
            url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/images/v1/" + cloudflareId;
        } else if ("VIDEO".equalsIgnoreCase(mediaType)) {
            url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/" + cloudflareId;
        } else {
            throw new IllegalArgumentException("Invalid media type: " + mediaType);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + apiToken);
        HttpEntity<String> entity = new HttpEntity<>(headers);

        ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);

        return response.getBody(); // contains full metadata including playback urls
    }

    public JsonNode listFilesFromCloudflare(String mediaType) {
        String url;
        if (mediaType.equalsIgnoreCase("image")) {
            url = imagesBaseUrl;
            log.info("url {}", url);
        } else {
            url = streamBaseUrl;
            log.info("url {}", url);
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + apiToken);
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);

            log.info("Cloudflare response status={} body={}", response.getStatusCode(), response.getBody());
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                log.info(" Successfully fetched files from Cloudflare for mediaType={}", mediaType);
                return response.getBody();
            } else {
                log.warn("Cloudflare returned non-OK status: {} for mediaType={}", response.getStatusCode(), mediaType);
                return null;
            }
        } catch (Exception e) {
            log.error(" Error fetching files from Cloudflare for mediaType={}. Message={}", mediaType, e.getMessage(), e);
            throw new RuntimeException("Failed to fetch files from Cloudflare", e);
        }
    }

    public boolean deleteFile(String mediaType, String fileId) {
        String url;
        if (mediaType.equalsIgnoreCase("image")) {
            url = imagesBaseUrl + "/" + fileId;   // DELETE https://api.cloudflare.com/.../images/v1/{id}
        } else {
            url = streamBaseUrl + "/" + fileId;   // DELETE https://api.cloudflare.com/.../stream/{id}
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + apiToken);
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<JsonNode> response =
                    restTemplate.exchange(url, HttpMethod.DELETE, entity, JsonNode.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Successfully deleted {} with id={} from Cloudflare", mediaType, fileId);
                return true;
            } else {
                log.warn("Failed to delete from Cloudflare: status={} body={}",
                        response.getStatusCode(), response.getBody());
                return false;
            }
        } catch (Exception e) {
            log.error("Error deleting {} from Cloudflare: {}", mediaType, e.getMessage(), e);
            return false;
        }
    }

    public MediaFile createDirectUpload(String fileName, String mediaType, String authorization) {
        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/direct_upload";
        String organizationId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = Map.of(
                "maxDurationSeconds", 3600, // optional
                "expiry", Instant.now().plus(1, ChronoUnit.HOURS).toString()
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getBody() == null || !(Boolean) response.getBody().get("success")) {
            throw new RuntimeException("Cloudflare direct upload creation failed: " + response);
        }


        // Extract result from Cloudflare response
        Map<String, Object> result = (Map<String, Object>) response.getBody().get("result");

        String cloudflareId = (String) result.get("uid");
        String uploadUrl = (String) result.get("uploadURL");


        String detailsUrl = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/" + cloudflareId;
        HttpEntity<Void> detailsEntity = new HttpEntity<>(headers);
        ResponseEntity<Map> detailsResponse = restTemplate.exchange(detailsUrl, HttpMethod.GET, detailsEntity, Map.class);

        Map<String, Object> details = (Map<String, Object>) detailsResponse.getBody().get("result");
        Map<String, Object> playback = (Map<String, Object>) details.get("playback");
        String playbackUrl = (String) playback.get("hls"); // or "dash"


        // Save metadata in DB
        MediaFile mediaFile = MediaFile.builder()
                .fileName(fileName)
                .cloudflareId(cloudflareId)
                .uploadUrl(uploadUrl)
                .url(playbackUrl) // public video URL
                .mediaType(mediaType.toUpperCase())
                .organizationId(organizationId)
                .build();
        return mediaFileRepository.save(mediaFile);
    }


    public List<MediaFile> getAllImagesByOrgId(String orgId) {
        return mediaFileRepository.findByOrganizationIdAndMediaType(orgId, "IMAGE");
    }

    public List<MediaFile> getAllVideosByOrgId(String orgId) {
        return mediaFileRepository.findByOrganizationIdAndMediaType(orgId, "VIDEO");
    }


}
