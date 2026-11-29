package com.lms.storageservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.storageservice.model.MediaFile;
import com.lms.storageservice.repository.MediaFileRepository;
import com.lms.storageservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
@RequiredArgsConstructor
public class YouTubeUploadService {

    @Value("${youtube.client-id:}")
    private String youtubeClientId;

    @Value("${youtube.client-secret:}")
    private String youtubeClientSecret;

    @Value("${youtube.refresh-token:}")
    private String youtubeRefreshToken;

    @Value("${youtube.default-privacy-status:unlisted}")
    private String youtubeDefaultPrivacyStatus;

    private final RestTemplate rest = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();
    private final JwtUtil jwtUtil;
    private final MediaFileRepository mediaFileRepository;

    public Map<String, Object> uploadVideo(
            String authorization,
            MultipartFile file,
            String title,
            String description,
            String privacyStatus,
            String tagsCsv
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("file is required");
        }
        if (!hasCredentials()) {
            throw new IllegalArgumentException("YouTube OAuth credentials are missing. Set YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN");
        }

        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        String finalTitle = (title != null && !title.isBlank()) ? title : file.getOriginalFilename();
        String finalDescription = (description != null) ? description : "";
        String finalPrivacy = normalizePrivacyStatus(privacyStatus);
        String contentType = (file.getContentType() != null && !file.getContentType().isBlank())
                ? file.getContentType()
                : "application/octet-stream";
        List<String> tags = parseTags(tagsCsv);

        try {
            String accessToken = getYouTubeAccessToken();
            String uploadUrl = createResumableUploadSession(
                    accessToken,
                    finalTitle,
                    finalDescription,
                    finalPrivacy,
                    tags,
                    file.getSize(),
                    contentType
            );
            JsonNode uploadResult = uploadBytesToYouTube(uploadUrl, file.getBytes(), contentType);
            String videoId = uploadResult.path("id").asText(null);
            if (videoId == null || videoId.isBlank()) {
                throw new IllegalArgumentException("YouTube upload succeeded but video id is missing");
            }

            String watchUrl = "https://www.youtube.com/watch?v=" + videoId;
            String embedUrl = "https://www.youtube.com/embed/" + videoId;

            MediaFile saved = mediaFileRepository.save(
                    MediaFile.builder()
                            .fileName(file.getOriginalFilename())
                            .cloudflareId(videoId)
                            .url(watchUrl)
                            .uploadUrl(embedUrl)
                            .mediaType("VIDEO")
                            .organizationId(orgId)
                            .build()
            );

            Map<String, Object> out = new HashMap<>();
            out.put("provider", "YOUTUBE");
            out.put("videoId", videoId);
            out.put("watchUrl", watchUrl);
            out.put("embedUrl", embedUrl);
            out.put("status", uploadResult.path("status").path("uploadStatus").asText("uploaded"));
            out.put("mediaFileId", saved.getId());
            out.put("fileName", saved.getFileName());
            return out;
        } catch (HttpClientErrorException e) {
            throw mapUploadException(e);
        } catch (Exception e) {
            if (e instanceof IllegalArgumentException) {
                throw (IllegalArgumentException) e;
            }
            throw new IllegalArgumentException("YouTube upload failed: " + e.getMessage());
        }
    }

    private String createResumableUploadSession(
            String accessToken,
            String title,
            String description,
            String privacyStatus,
            List<String> tags,
            long fileSize,
            String contentType
    ) {
        String url = UriComponentsBuilder
                .fromHttpUrl("https://www.googleapis.com/upload/youtube/v3/videos")
                .queryParam("part", "snippet,status")
                .queryParam("uploadType", "resumable")
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Upload-Content-Type", contentType);
        headers.set("X-Upload-Content-Length", String.valueOf(fileSize));

        Map<String, Object> snippet = new HashMap<>();
        snippet.put("title", title);
        snippet.put("description", description);
        if (!tags.isEmpty()) {
            snippet.put("tags", tags);
        }

        Map<String, Object> body = new HashMap<>();
        body.put("snippet", snippet);
        body.put("status", Map.of("privacyStatus", privacyStatus));

        ResponseEntity<String> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class
        );

        String uploadLocation = response.getHeaders().getFirst("Location");
        if (uploadLocation == null || uploadLocation.isBlank()) {
            throw new IllegalArgumentException("YouTube upload session location is missing");
        }
        return uploadLocation;
    }

    private JsonNode uploadBytesToYouTube(String uploadUrl, byte[] fileBytes, String contentType) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(contentType));
        headers.setContentLength(fileBytes.length);

        ResponseEntity<String> response = rest.exchange(
                uploadUrl,
                HttpMethod.PUT,
                new HttpEntity<>(fileBytes, headers),
                String.class
        );
        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null || response.getBody().isBlank()) {
            throw new IllegalArgumentException("YouTube upload did not return video metadata");
        }
        return mapper.readTree(response.getBody());
    }

    private String getYouTubeAccessToken() {
        String url = "https://oauth2.googleapis.com/token";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        String form = "client_id=" + encode(youtubeClientId)
                + "&client_secret=" + encode(youtubeClientSecret)
                + "&refresh_token=" + encode(youtubeRefreshToken)
                + "&grant_type=refresh_token";

        ResponseEntity<JsonNode> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(form, headers),
                JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new IllegalArgumentException("Failed to get YouTube access token");
        }

        String token = response.getBody().path("access_token").asText(null);
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("YouTube access_token missing in response");
        }
        return token;
    }

    private IllegalArgumentException mapUploadException(HttpClientErrorException e) {
        String body = e.getResponseBodyAsString();
        if (body != null && body.contains("insufficientPermissions")) {
            return new IllegalArgumentException("YouTube scope missing. Reconnect OAuth with scope https://www.googleapis.com/auth/youtube.upload");
        }
        if (body != null && body.contains("invalid_grant")) {
            return new IllegalArgumentException("Invalid YouTube refresh token. Reconnect Google OAuth and update YOUTUBE_REFRESH_TOKEN");
        }
        if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
            return new IllegalArgumentException("YouTube authentication failed. Check YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN");
        }
        return new IllegalArgumentException("YouTube API error: " + e.getStatusCode().value() + " " + e.getStatusText());
    }

    private boolean hasCredentials() {
        return youtubeClientId != null && !youtubeClientId.isBlank()
                && youtubeClientSecret != null && !youtubeClientSecret.isBlank()
                && youtubeRefreshToken != null && !youtubeRefreshToken.isBlank();
    }

    private String normalizePrivacyStatus(String privacyStatus) {
        String raw = (privacyStatus == null || privacyStatus.isBlank())
                ? youtubeDefaultPrivacyStatus
                : privacyStatus.trim().toLowerCase(Locale.ROOT);
        if (!raw.equals("private") && !raw.equals("public") && !raw.equals("unlisted")) {
            throw new IllegalArgumentException("privacyStatus must be one of: private, public, unlisted");
        }
        return raw;
    }

    private List<String> parseTags(String tagsCsv) {
        if (tagsCsv == null || tagsCsv.isBlank()) {
            return Collections.emptyList();
        }
        String[] parts = tagsCsv.split(",");
        List<String> out = new ArrayList<>();
        for (String part : parts) {
            String t = part.trim();
            if (!t.isBlank()) {
                out.add(t);
            }
        }
        return out;
    }

    private String encode(String value) {
        return java.net.URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
