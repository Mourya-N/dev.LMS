package com.lms.storageservice.service;

import com.lms.storageservice.model.MediaFile;
import com.lms.storageservice.repository.MediaFileRepository;
import com.lms.storageservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;
import java.io.IOException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    @Value("${cloudinary.cloud-name:}")
    private String cloudName;

    @Value("${cloudinary.api-key:}")
    private String apiKey;

    @Value("${cloudinary.api-secret:}")
    private String apiSecret;

    @Value("${cloudinary.upload-folder:lms}")
    private String defaultUploadFolder;

    private final JwtUtil jwtUtil;
    private final MediaFileRepository mediaFileRepository;

    public MediaFile uploadFile(MultipartFile file, String authorization) throws IOException {
        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        String contentType = file.getContentType();
        String resourceType = "raw";
        if (contentType != null) {
            if (contentType.startsWith("image/")) {
                resourceType = "image";
            } else if (contentType.startsWith("video/")) {
                resourceType = "video";
            }
        }

        long timestamp = Instant.now().getEpochSecond();
        String folder = defaultUploadFolder + "/org-" + orgId + "/" + resourceType + "s";

        String toSign = "folder=" + folder + "&timestamp=" + timestamp;
        String signature = sha1Hex(toSign + apiSecret);

        String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/" + resourceType + "/upload";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        LinkedMultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename();
            }
        });
        body.add("folder", folder);
        body.add("timestamp", timestamp);
        body.add("api_key", apiKey);
        body.add("signature", signature);

        HttpEntity<LinkedMultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);
        Map<String, Object> resBody = response.getBody();
        if (resBody == null || !response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Cloudinary upload failed: " + response);
        }

        String publicId = (String) resBody.get("public_id");
        String secureUrl = (String) resBody.get("secure_url");
        Number bytes = (Number) resBody.get("bytes");
        long size = (bytes != null) ? bytes.longValue() : file.getSize();

        MediaFile mediaFile = MediaFile.builder()
                .fileName(file.getOriginalFilename())
                .cloudflareId(publicId)
                .url(secureUrl)
                .mediaType(resourceType.toUpperCase())
                .organizationId(orgId)
                .fileSize(size)
                .build();

        return mediaFileRepository.save(mediaFile);
    }

    public Map<String, Object> createUploadSignature(String resourceType, String authorization) {
        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        long timestamp = Instant.now().getEpochSecond();
        String type = (resourceType != null) ? resourceType.toLowerCase() : "video";
        String folder = defaultUploadFolder + "/org-" + orgId + "/" + type + "s";

        String toSign = "folder=" + folder + "&timestamp=" + timestamp;
        String signature = sha1Hex(toSign + apiSecret);

        Map<String, Object> response = new HashMap<>();
        response.put("cloudName", cloudName);
        response.put("apiKey", apiKey);
        response.put("timestamp", timestamp);
        response.put("folder", folder);
        response.put("signature", signature);
        response.put("resourceType", type);
        response.put("uploadUrl", "https://api.cloudinary.com/v1_1/" + cloudName + "/" + type + "/upload");
        return response;
    }



    public MediaFile saveUploadedMetadata(
            String authorization,
            String fileName,
            String publicId,
            String secureUrl,
            String mediaType,
            String courseId,
            Long fileSize,
            String courseTag,
            String subjectTag,
            String topicTag
    ) {
        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        MediaFile mediaFile = MediaFile.builder()
                .fileName(fileName)
                .cloudflareId(publicId)
                .url(secureUrl)
                .mediaType(mediaType != null ? mediaType.toUpperCase() : "VIDEO")
                .organizationId(orgId)
                .courseId(courseId)
                .fileSize(fileSize)
                .courseTag(courseTag)
                .subjectTag(subjectTag)
                .topicTag(topicTag)
                .build();
        return mediaFileRepository.save(mediaFile);
    }

    public Map<String, Object> getCloudinaryUsage() {
        if (cloudName == null || cloudName.isEmpty() || apiKey == null || apiKey.isEmpty() || apiSecret == null || apiSecret.isEmpty()) {
            throw new IllegalStateException("Cloudinary credentials are not configured.");
        }
        
        String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/usage";
        org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
        
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setBasicAuth(apiKey, apiSecret);
        
        org.springframework.http.HttpEntity<Void> entity = new org.springframework.http.HttpEntity<>(headers);
        
        try {
            org.springframework.http.ResponseEntity<Map> response = restTemplate.exchange(
                    url,
                    org.springframework.http.HttpMethod.GET,
                    entity,
                    Map.class
            );
            return response.getBody();
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch usage from Cloudinary: " + e.getMessage(), e);
        }
    }

    public long getOrgRealTimeStorageFromCloudinary(String orgId) {
        if (cloudName == null || cloudName.isEmpty() || apiKey == null || apiKey.isEmpty() || apiSecret == null || apiSecret.isEmpty()) {
            return -1L;
        }

        String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/resources/search";
        org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setBasicAuth(apiKey, apiSecret);
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);

        Map<String, Object> body = new HashMap<>();
        body.put("expression", "folder:" + defaultUploadFolder + "/org-" + orgId + "/*");
        body.put("max_results", 500);

        org.springframework.http.HttpEntity<Map<String, Object>> entity = new org.springframework.http.HttpEntity<>(body, headers);

        try {
            org.springframework.http.ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> resBody = response.getBody();
            if (resBody != null && resBody.containsKey("resources")) {
                java.util.List<Map<String, Object>> resources = (java.util.List<Map<String, Object>>) resBody.get("resources");
                long totalBytes = 0;
                for (Map<String, Object> resource : resources) {
                    if (resource.containsKey("bytes")) {
                        Number bytes = (Number) resource.get("bytes");
                        totalBytes += bytes.longValue();
                    }
                }
                return totalBytes;
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch search results from Cloudinary for org " + orgId + ": " + e.getMessage());
        }
        return -1L;
    }

    public String deleteFile(String mediaType, String publicId) {
        if (cloudName == null || cloudName.isEmpty() || apiKey == null || apiKey.isEmpty() || apiSecret == null || apiSecret.isEmpty()) {
            throw new IllegalStateException("Cloudinary credentials are not configured.");
        }

        String type = (mediaType != null) ? mediaType.toLowerCase() : "video";
        if ("pdf".equals(type) || "raw".equals(type) || "document".equals(type)) {
            type = "raw";
        }

        long timestamp = Instant.now().getEpochSecond();
        String toSign = "public_id=" + publicId + "&timestamp=" + timestamp;
        String signature = sha1Hex(toSign + apiSecret);

        String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/" + type + "/destroy";
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("public_id", publicId);
        body.add("timestamp", timestamp);
        body.add("signature", signature);
        body.add("api_key", apiKey);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, requestEntity, Map.class);
            Map<String, Object> resBody = response.getBody();
            if (resBody != null) {
                return (String) resBody.get("result");
            }
        } catch (Exception e) {
            System.err.println("Cloudinary delete failed: " + e.getMessage());
            return "error: " + e.getMessage();
        }
        return "failed";
    }

    private String sha1Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] hash = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Unable to generate signature", e);
        }
    }
}
