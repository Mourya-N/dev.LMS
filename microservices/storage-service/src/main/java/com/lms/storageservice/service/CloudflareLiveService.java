// src/main/java/com/lms/storageservice/service/CloudflareLiveService.java
package com.lms.storageservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.storageservice.model.LiveInput;
import com.lms.storageservice.repository.LiveInputRepository;
import com.lms.storageservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudflareLiveService {

    @Value("${streaming.provider:cloudflare}")
    private String streamingProvider;

    @Value("${cloudflare.account-id}")
    private String accountId;

    @Value("${cloudflare.api-token}")
    private String apiToken;

    @Value("${cloudinary.live.stream-id:}")
    private String cloudinaryStreamId;

    @Value("${cloudinary.live.status:IDLE}")
    private String cloudinaryStatus;

    @Value("${cloudinary.live.rtmp-url:}")
    private String cloudinaryRtmpUrl;

    @Value("${cloudinary.live.stream-key:}")
    private String cloudinaryStreamKey;

    @Value("${cloudinary.live.hls-url:}")
    private String cloudinaryHlsUrl;

    @Value("${cloudinary.live.player-link:}")
    private String cloudinaryPlayerLink;

    @Value("${cloudinary.cloud-name:}")
    private String cloudinaryCloudName;

    @Value("${cloudinary.api-key:}")
    private String cloudinaryApiKey;

    @Value("${cloudinary.api-secret:}")
    private String cloudinaryApiSecret;

    @Value("${cloudinary.live.idle-timeout-sec:60}")
    private Integer cloudinaryIdleTimeoutSec;

    @Value("${cloudinary.live.max-runtime-sec:10800}")
    private Integer cloudinaryMaxRuntimeSec;

    @Value("${youtube.client-id:}")
    private String youtubeClientId;

    @Value("${youtube.client-secret:}")
    private String youtubeClientSecret;

    @Value("${youtube.refresh-token:}")
    private String youtubeRefreshToken;

    @Value("${youtube.default-privacy-status:unlisted}")
    private String youtubeDefaultPrivacyStatus;

    private final RestTemplate rest = new RestTemplate();
    private final LiveInputRepository repo;
    private final JwtUtil jwtUtil;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();

    // Create Cloudflare Live Input and save to DB (call when instructor starts)
    public LiveInput createLiveInputForClass(Long classId, String label, String authorization, Instant scheduledAt) {
        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/live_inputs";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String,Object> body = new HashMap<>();
        body.put("meta", Map.of("name", label));
        body.put("record", false);

        HttpEntity<Map<String,Object>> req = new HttpEntity<>(body, headers);

        ResponseEntity<JsonNode> resp = rest.postForEntity(url, req, JsonNode.class);
        if (!resp.getStatusCode().is2xxSuccessful() || resp.getBody() == null || !resp.getBody().path("success").asBoolean()) {
            String err = resp.hasBody() ? resp.getBody().toString() : "empty response";
            log.error("Cloudflare create live input failed: {}", err);
            throw new RuntimeException("Cloudflare live input creation failed: " + err);
        }

        JsonNode result = resp.getBody().path("result");
        String uid = result.path("uid").asText();
        String webRtcIngest = result.path("webRTC").path("url").asText(null);       // WHIP publish
        String webRtcPlayback = result.path("webRTCPlayback").path("url").asText(null); // WHEP playback
        boolean ready = result.path("readyToStream").asBoolean(false);

        LiveInput li = LiveInput.builder()
                .classId(classId)
                .label(label)
                .uid(uid)
                .webRtcIngestUrl(webRtcIngest)
                .webRtcPlaybackUrl(webRtcPlayback)
                .status(ready ? "READY" : "CREATED")
                .organizationId(orgId)
                .scheduledAt(scheduledAt)
                .createdAt(Instant.now())
                .build();

        return repo.save(li);
    }

    public LiveInput getByClassId(Long classId) {
        Optional<LiveInput> opt = repo.findByClassId(classId);
        return opt.orElse(null);
    }

    public LiveInput save(LiveInput li) { return repo.save(li); }

    public boolean isCloudinaryProvider() {
        return "cloudinary".equalsIgnoreCase(streamingProvider);
    }

    public boolean isYouTubeProvider() {
        return "youtube".equalsIgnoreCase(streamingProvider);
    }

    public LiveInput createOrGetCloudinaryInput(Long classId, String label, String authorization, Instant scheduledAt) {
        Optional<LiveInput> existing = repo.findByClassId(classId);
        if (existing.isPresent()) {
            return existing.get();
        }

        String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
        Map<String, String> stream = createCloudinaryLiveStream(label, classId);

        LiveInput li = LiveInput.builder()
                .classId(classId)
                .label(label)
                .uid(stream.get("streamId"))
                .webRtcIngestUrl(stream.get("ingestUrl"))
                .webRtcPlaybackUrl(stream.get("playbackUrl"))
                .status(cloudinaryStatus)
                .organizationId(orgId)
                .scheduledAt(scheduledAt)
                .createdAt(Instant.now())
                .build();

        return repo.save(li);
    }

    public String getCloudinaryPlayerLink() {
        return cloudinaryPlayerLink;
    }

    public String getCloudinaryStreamKey() {
        return cloudinaryStreamKey;
    }

    public LiveInput createOrGetSession(Long classId, String label, String authorization, String scheduledAt) {
        Instant parsedSchedule = parseInstant(scheduledAt);
        LiveInput existing = getByClassId(classId);
        if (existing != null) {
            return existing;
        }

        if (isCloudinaryProvider()) {
            return createOrGetCloudinaryInput(classId, label, authorization, parsedSchedule);
        }

        if (isYouTubeProvider()) {
            throw new IllegalArgumentException("Use /api/live/youtube/session for youtube provider");
        }

        return createLiveInputForClass(classId, label, authorization, parsedSchedule);
    }

    public LiveInput createOrGetYouTubeInput(
            Long classId,
            String label,
            String authorization,
            String scheduledAt,
            String youtubeVideoId,
            String youtubeWatchUrl,
            String youtubeEmbedUrl,
            String ingestUrl
    ) {
        try {
            LiveInput existing = getByClassId(classId);
            if (existing != null) {
                return existing;
            }

            String orgId = jwtUtil.extractOrganizationIdFromAuthHeader(authorization);
            Instant parsedSchedule = parseInstant(scheduledAt);
            String videoId = normalizeYouTubeVideoId(youtubeVideoId, youtubeWatchUrl, youtubeEmbedUrl);
            String watchUrl;
            String embedUrl;
            String finalIngestUrl = ingestUrl;

            if (isBlank(videoId) && hasYouTubeApiCredentials()) {
                Map<String, String> created = autoCreateYouTubeLiveResources(label, parsedSchedule);
                videoId = created.get("videoId");
                watchUrl = created.get("watchUrl");
                embedUrl = created.get("embedUrl");
                finalIngestUrl = created.get("ingestUrl");
            } else {
                if (isBlank(videoId)) {
                    throw new IllegalArgumentException("youtubeVideoId or a valid youtubeWatchUrl/youtubeEmbedUrl is required");
                }
                watchUrl = !isBlank(youtubeWatchUrl) ? youtubeWatchUrl : "https://www.youtube.com/watch?v=" + videoId;
                embedUrl = !isBlank(youtubeEmbedUrl) ? youtubeEmbedUrl : "https://www.youtube.com/embed/" + videoId;
            }

            LiveInput li = LiveInput.builder()
                    .classId(classId)
                    .label(label)
                    .uid(videoId)
                    .webRtcIngestUrl(finalIngestUrl)
                    .webRtcPlaybackUrl(embedUrl)
                    .status("READY")
                    .organizationId(orgId)
                    .scheduledAt(parsedSchedule)
                    .createdAt(Instant.now())
                    .build();

            return repo.save(li);
        } catch (HttpClientErrorException e) {
            throw mapYouTubeApiException(e);
        }
    }

    public LiveInput updateStatusByClassId(Long classId, String status) {
        LiveInput li = repo.findByClassId(classId)
                .orElseThrow(() -> new IllegalArgumentException("Live session not found for classId: " + classId));

        if (isYouTubeProvider()) {
            try {
                if ("STREAMING".equalsIgnoreCase(status)) {
                    transitionYouTubeBroadcast(li.getUid(), "testing");
                    transitionYouTubeBroadcast(li.getUid(), "live");
                } else if ("STOPPED".equalsIgnoreCase(status)) {
                    transitionYouTubeBroadcast(li.getUid(), "complete");
                }
            } catch (HttpClientErrorException e) {
                throw mapYouTubeApiException(e);
            }
        }

        li.setStatus(status);
        return repo.save(li);
    }

    public List<LiveInput> listByOrganization(String organizationId) {
        return repo.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }

    public Optional<LiveInput> findByUid(String uid) {
        return repo.findByUid(uid);
    }

    public Optional<LiveInput> findByUidPart(String uidPart) {
        List<LiveInput> candidates = repo.findByUidContaining(uidPart);
        if (candidates.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(candidates.get(0));
    }

    private Instant parseInstant(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Instant.parse(value);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("scheduledAt must be ISO-8601 instant format");
        }
    }

    private Map<String, String> createCloudinaryLiveStream(String label, Long classId) {
        if (isBlank(cloudinaryCloudName) || isBlank(cloudinaryApiKey) || isBlank(cloudinaryApiSecret)) {
            throw new IllegalStateException("Cloudinary credentials are missing for dynamic live stream creation");
        }

        String url = "https://api.cloudinary.com/v2/video/" + cloudinaryCloudName + "/live_streams";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Basic " + basicAuthToken(cloudinaryApiKey, cloudinaryApiSecret));

        Map<String, Object> body = new HashMap<>();
        body.put("name", label + "-" + classId);
        body.put("input", Map.of("type", "rtmp"));
        body.put("idle_timeout_sec", cloudinaryIdleTimeoutSec);
        body.put("max_runtime_sec", cloudinaryMaxRuntimeSec);

        ResponseEntity<JsonNode> response = rest.postForEntity(url, new HttpEntity<>(body, headers), JsonNode.class);
        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Cloudinary live stream creation failed");
        }

        JsonNode root = response.getBody();
        JsonNode data = root.has("data") ? root.path("data") : root;

        String streamId = textOrNull(data, "id");
        String inputUri = data.path("input").path("uri").asText(null);
        String streamKey = data.path("input").path("stream_key").asText(null);
        String hlsUrl = extractHlsUrl(data);

        if (isBlank(streamId) || isBlank(inputUri) || isBlank(streamKey) || isBlank(hlsUrl)) {
            throw new RuntimeException("Cloudinary response missing stream details: " + root);
        }

        String ingestUrl = inputUri.endsWith("/") ? inputUri + streamKey : inputUri + "/" + streamKey;
        Map<String, String> result = new HashMap<>();
        result.put("streamId", streamId);
        result.put("ingestUrl", ingestUrl);
        result.put("playbackUrl", hlsUrl);
        return result;
    }

    private boolean deleteCloudinaryLiveInput(String uid) {
        if (isBlank(cloudinaryCloudName) || isBlank(cloudinaryApiKey) || isBlank(cloudinaryApiSecret)) {
            return false;
        }
        String url = "https://api.cloudinary.com/v2/video/" + cloudinaryCloudName + "/live_streams/" + uid;
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Basic " + basicAuthToken(cloudinaryApiKey, cloudinaryApiSecret));
        ResponseEntity<JsonNode> response = rest.exchange(url, HttpMethod.DELETE, new HttpEntity<>(headers), JsonNode.class);
        boolean ok = response.getStatusCode().is2xxSuccessful();
        if (ok) {
            repo.deleteByUid(uid);
        }
        return ok;
    }

    private String extractHlsUrl(JsonNode data) {
        if (data.path("outputs").isArray()) {
            for (JsonNode output : data.path("outputs")) {
                String url = output.path("url").asText("");
                if (url.contains(".m3u8")) {
                    return url;
                }
            }
        }
        if (!data.path("playback_url").isMissingNode()) {
            return data.path("playback_url").asText(null);
        }
        return null;
    }

    private String basicAuthToken(String key, String secret) {
        String raw = key + ":" + secret;
        return Base64.getEncoder().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    private String textOrNull(JsonNode node, String key) {
        JsonNode value = node.path(key);
        return value.isMissingNode() ? null : value.asText(null);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private boolean hasYouTubeApiCredentials() {
        return !isBlank(youtubeClientId) && !isBlank(youtubeClientSecret) && !isBlank(youtubeRefreshToken);
    }

    private Map<String, String> autoCreateYouTubeLiveResources(String label, Instant scheduledAt) {
        String token = getYouTubeAccessToken();
        String broadcastId = createYouTubeBroadcast(token, label, scheduledAt);
        Map<String, String> streamInfo = createYouTubeStream(token, label);
        bindBroadcastToStream(token, broadcastId, streamInfo.get("streamId"));

        Map<String, String> out = new HashMap<>();
        out.put("videoId", broadcastId);
        out.put("watchUrl", "https://www.youtube.com/watch?v=" + broadcastId);
        out.put("embedUrl", "https://www.youtube.com/embed/" + broadcastId);
        out.put("ingestUrl", streamInfo.get("ingestUrl"));
        return out;
    }

    private String getYouTubeAccessToken() {
        String url = "https://oauth2.googleapis.com/token";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        String body = "client_id=" + youtubeClientId
                + "&client_secret=" + youtubeClientSecret
                + "&refresh_token=" + youtubeRefreshToken
                + "&grant_type=refresh_token";

        ResponseEntity<JsonNode> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Failed to get YouTube access token");
        }

        String token = response.getBody().path("access_token").asText(null);
        if (isBlank(token)) {
            throw new RuntimeException("YouTube access_token missing in token response");
        }
        return token;
    }

    private String createYouTubeBroadcast(String accessToken, String label, Instant scheduledAt) {
        String url = UriComponentsBuilder
                .fromHttpUrl("https://www.googleapis.com/youtube/v3/liveBroadcasts")
                .queryParam("part", "snippet,status,contentDetails")
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        String startTime = (scheduledAt != null ? scheduledAt : Instant.now().plusSeconds(300)).toString();
        Map<String, Object> body = new HashMap<>();
        body.put("snippet", Map.of(
                "title", label,
                "scheduledStartTime", startTime
        ));
        body.put("status", Map.of(
                "privacyStatus", youtubeDefaultPrivacyStatus
        ));
        body.put("contentDetails", Map.of(
                "enableAutoStart", true,
                "enableAutoStop", true
        ));

        ResponseEntity<JsonNode> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Failed to create YouTube broadcast");
        }

        String id = response.getBody().path("id").asText(null);
        if (isBlank(id)) {
            throw new RuntimeException("YouTube broadcast id missing in response");
        }
        return id;
    }

    private Map<String, String> createYouTubeStream(String accessToken, String label) {
        String url = UriComponentsBuilder
                .fromHttpUrl("https://www.googleapis.com/youtube/v3/liveStreams")
                .queryParam("part", "snippet,cdn,status")
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = new HashMap<>();
        body.put("snippet", Map.of("title", label + "-stream"));
        body.put("cdn", Map.of(
                "frameRate", "variable",
                "resolution", "variable",
                "ingestionType", "rtmp"
        ));

        ResponseEntity<JsonNode> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Failed to create YouTube stream");
        }

        JsonNode root = response.getBody();
        String streamId = root.path("id").asText(null);
        String address = root.path("cdn").path("ingestionInfo").path("ingestionAddress").asText(null);
        String streamName = root.path("cdn").path("ingestionInfo").path("streamName").asText(null);
        if (isBlank(streamId) || isBlank(address) || isBlank(streamName)) {
            throw new RuntimeException("YouTube stream response missing ingestion details");
        }

        Map<String, String> out = new HashMap<>();
        out.put("streamId", streamId);
        out.put("ingestUrl", address + "/" + streamName);
        return out;
    }

    private void bindBroadcastToStream(String accessToken, String broadcastId, String streamId) {
        String url = UriComponentsBuilder
                .fromHttpUrl("https://www.googleapis.com/youtube/v3/liveBroadcasts/bind")
                .queryParam("id", broadcastId)
                .queryParam("streamId", streamId)
                .queryParam("part", "id,contentDetails")
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);

        ResponseEntity<JsonNode> response = rest.exchange(
                url,
                HttpMethod.POST,
                new HttpEntity<>(headers),
                JsonNode.class
        );
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Failed to bind YouTube broadcast to stream");
        }
    }

    private void transitionYouTubeBroadcast(String broadcastId, String broadcastStatus) {
        if (!hasYouTubeApiCredentials()) {
            return;
        }
        String token = getYouTubeAccessToken();
        String url = UriComponentsBuilder
                .fromHttpUrl("https://www.googleapis.com/youtube/v3/liveBroadcasts/transition")
                .queryParam("broadcastStatus", broadcastStatus)
                .queryParam("id", broadcastId)
                .queryParam("part", "status")
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        ResponseEntity<JsonNode> response = rest.exchange(url, HttpMethod.POST, new HttpEntity<>(headers), JsonNode.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Failed to transition YouTube broadcast to " + broadcastStatus);
        }
    }

    private void deleteYouTubeBroadcast(String broadcastId) {
        if (!hasYouTubeApiCredentials()) {
            return;
        }
        try {
            String token = getYouTubeAccessToken();
            String url = UriComponentsBuilder
                    .fromHttpUrl("https://www.googleapis.com/youtube/v3/liveBroadcasts")
                    .queryParam("id", broadcastId)
                    .build()
                    .toUriString();
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(token);
            rest.exchange(url, HttpMethod.DELETE, new HttpEntity<>(headers), String.class);
        } catch (Exception e) {
            log.warn("Failed to delete YouTube broadcast id={} : {}", broadcastId, e.getMessage());
        }
    }

    private String normalizeYouTubeVideoId(String explicitId, String watchUrl, String embedUrl) {
        if (!isBlank(explicitId)) {
            return explicitId.trim();
        }
        String fromWatch = parseVideoIdFromWatchUrl(watchUrl);
        if (!isBlank(fromWatch)) {
            return fromWatch;
        }
        return parseVideoIdFromEmbedUrl(embedUrl);
    }

    private String parseVideoIdFromWatchUrl(String url) {
        if (isBlank(url)) {
            return null;
        }
        int idx = url.indexOf("v=");
        if (idx < 0) {
            return null;
        }
        String video = url.substring(idx + 2);
        int amp = video.indexOf('&');
        if (amp >= 0) {
            video = video.substring(0, amp);
        }
        return video.isBlank() ? null : video;
    }

    private String parseVideoIdFromEmbedUrl(String url) {
        if (isBlank(url)) {
            return null;
        }
        String marker = "/embed/";
        int idx = url.indexOf(marker);
        if (idx < 0) {
            return null;
        }
        String video = url.substring(idx + marker.length());
        int q = video.indexOf('?');
        if (q >= 0) {
            video = video.substring(0, q);
        }
        return video.isBlank() ? null : video;
    }

    private IllegalArgumentException mapYouTubeApiException(HttpClientErrorException e) {
        String body = e.getResponseBodyAsString();
        if (body != null && body.contains("liveStreamingNotEnabled")) {
            return new IllegalArgumentException(
                    "YouTube channel is not enabled for live streaming. Enable it at https://www.youtube.com/features and wait for activation."
            );
        }
        if (body != null && body.contains("invalid_grant")) {
            return new IllegalArgumentException("Invalid YouTube refresh token. Reconnect Google OAuth and update YOUTUBE_REFRESH_TOKEN.");
        }
        if (body != null && body.contains("insufficientPermissions")) {
            return new IllegalArgumentException("YouTube OAuth scope is missing. Reconnect with https://www.googleapis.com/auth/youtube.");
        }
        if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
            return new IllegalArgumentException("YouTube authentication failed. Check YOUTUBE_CLIENT_ID/SECRET and refresh token.");
        }
        return new IllegalArgumentException("YouTube API error: " + e.getStatusCode().value() + " " + e.getStatusText());
    }

    // fetch details from Cloudflare for an existing uid (optional)
    public JsonNode fetchCloudflareLiveInputDetails(String uid) {
        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/live_inputs/" + uid;
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        ResponseEntity<JsonNode> resp = rest.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
        return resp.getBody();
    }

    // delete
    public boolean deleteLiveInput(String uid) {
        if (isCloudinaryProvider()) {
            return deleteCloudinaryLiveInput(uid);
        }
        if (isYouTubeProvider()) {
            Optional<LiveInput> existing = repo.findByUid(uid);
            if (existing.isPresent()) {
                deleteYouTubeBroadcast(uid);
                repo.delete(existing.get());
                return true;
            }
            return false;
        }

        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/live_inputs/" + uid;
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiToken);
        ResponseEntity<JsonNode> resp = rest.exchange(url, HttpMethod.DELETE, new HttpEntity<>(headers), JsonNode.class);
        boolean ok = resp.getStatusCode().is2xxSuccessful();
        if (ok) repo.deleteByUid(uid);
        return ok;
    }

    public void syncLiveInputs() {
        String url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/stream/live_inputs";

        var headers = new org.springframework.http.HttpHeaders();
        headers.set("Authorization", "Bearer " + apiToken);

        var entity = new org.springframework.http.HttpEntity<>(headers);
        var response = restTemplate.exchange(url, org.springframework.http.HttpMethod.GET, entity, String.class);

        try {
            JsonNode root = mapper.readTree(response.getBody());
            JsonNode result = root.path("result");

            if (result.isArray()) {
                for (JsonNode node : result) {
                    LiveInput liveInput = LiveInput.builder()
                            .uid(node.path("uid").asText())
                            .label(node.path("meta").path("name").asText())
                            .webRtcIngestUrl(node.path("webRTC").path("whip").asText())
                            .webRtcPlaybackUrl(node.path("webRTC").path("whep").asText())
                            .status(node.path("status").asText())
                            .createdAt(Instant.parse(node.path("created").asText()))
                            .build();

                    repo.save(liveInput);
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to sync live inputs", e);
        }
    }
}
