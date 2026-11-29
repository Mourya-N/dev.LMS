package com.lms.contentservice.controller;

import com.lms.contentservice.dto.ContentRequestDTO;
import com.lms.contentservice.dto.ContentResponseDTO;
import com.lms.contentservice.dto.ProgressRequest;
import com.lms.contentservice.dto.ProgressResponse;
import com.lms.contentservice.dto.ReorderContentDTO;
import com.lms.contentservice.service.ContentService;
import com.lms.contentservice.service.SectionService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contents")
@RequiredArgsConstructor
public class ContentController {

    private final ContentService contentService;
    private final SectionService sectionService;
    private final JwtDecoder jwtDecoder;

    @Value("${app.allowed-origins:http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000}")
    private String allowedOriginsProp;

    private List<String> allowedOrigins;

    @jakarta.annotation.PostConstruct
    public void init() {
        if (allowedOriginsProp != null && !allowedOriginsProp.trim().isEmpty()) {
            allowedOrigins = Arrays.stream(allowedOriginsProp.split(","))
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .collect(Collectors.toList());
        } else {
            allowedOrigins = Collections.emptyList();
        }
    }


    //  Create new content
    @PostMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ContentResponseDTO> createContent(@RequestBody ContentRequestDTO dto) {
        ContentResponseDTO createdContent = contentService.createContent(dto);
        return new ResponseEntity<>(createdContent, HttpStatus.CREATED);
    }

    //  Get contents by organization ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<ContentResponseDTO>> getContentById(@PathVariable String id) {
        List<ContentResponseDTO> contentList = contentService.getContentById(id);
        return ResponseEntity.ok(contentList); // always returns 200 + list
    }

    //  Get contents by course ID
    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<ContentResponseDTO>> getContentsByCourse(@PathVariable String courseId) {
        List<ContentResponseDTO> contents = contentService.getContentsByCourse(courseId);
        return ResponseEntity.ok(contents);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ContentResponseDTO> updateContent(
            @PathVariable String id,
            @RequestBody ContentRequestDTO dto) {
        ContentResponseDTO updated = contentService.updateContent(id, dto);
        return ResponseEntity.ok(updated);
    }

    //  Delete content by ID
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteContent(@PathVariable String id) {
        contentService.deleteContent(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteCourseContent(@PathVariable String courseId) {
        contentService.deleteContentByCourseId(courseId);
        sectionService.deleteSectionsByCourseId(courseId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> publishContent(@PathVariable String id) {
        contentService.publishContent(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/unpublish")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> unpublishContent(@PathVariable String id) {
        contentService.unpublishContent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/published")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<ContentResponseDTO>> getPublishedByCourse(@RequestParam String courseId) {
        return ResponseEntity.ok(
                contentService.getPublishedContentsByCourse(courseId)
        );
    }

    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<ContentResponseDTO>> getContentsBySection(@PathVariable String sectionId) {
        List<ContentResponseDTO> contents = contentService.getContentsBySectionId(sectionId);
        return ResponseEntity.ok(contents);
    }

    @PutMapping("/drag-drop")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<ContentResponseDTO>> dragAndDropContent(@RequestBody ReorderContentDTO dto) {
        return ResponseEntity.ok(contentService.dragAndDropContent(dto));
    }

    @PostMapping("/watched")
    public ResponseEntity<ProgressResponse> watchContent(@RequestBody ProgressRequest request) {
        ProgressResponse response = contentService.markContentAsWatched(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stream/{id}")
    public void streamVideo(
            @PathVariable String id,
            @RequestParam(value = "token", required = false) String token,
            @RequestHeader HttpHeaders headers,
            @RequestHeader(value = "Referer", required = false) String referer,
            HttpServletResponse response) throws IOException {

        // 1. Verify Referer
        boolean refererOk = false;
        if (referer != null && !referer.trim().isEmpty()) {
            String lowerReferer = referer.toLowerCase();
            for (String origin : allowedOrigins) {
                if (origin.equals("*") || lowerReferer.startsWith(origin)) {
                    refererOk = true;
                    break;
                }
            }
        } else {
            // Referer is missing. Check if this is a subsequent range request (WebKit range request pattern)
            List<String> rangeHeaders = headers.get("range");
            if (rangeHeaders != null && !rangeHeaders.isEmpty()) {
                String rangeStr = rangeHeaders.get(0);
                if (rangeStr != null && rangeStr.toLowerCase().startsWith("bytes=")) {
                    String rangeVal = rangeStr.substring(6).trim();
                    if (rangeVal.startsWith("-")) {
                        refererOk = true;
                    } else {
                        int hyphenIndex = rangeVal.indexOf('-');
                        String startStr = hyphenIndex != -1 ? rangeVal.substring(0, hyphenIndex).trim() : rangeVal;
                        if (!startStr.isEmpty()) {
                            try {
                                long startByte = Long.parseLong(startStr);
                                if (startByte > 0) {
                                    refererOk = true;
                                }
                            } catch (NumberFormatException e) {
                                // ignore
                            }
                        }
                    }
                }
            }
        }

        if (!refererOk) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Access denied: Invalid referer or direct playback.");
            return;
        }

        // 2. Verify Token
        if (token == null || token.isEmpty()) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Access denied: Token is missing.");
            return;
        }

        try {
            jwtDecoder.decode(token);
        } catch (Exception e) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Access denied: Token is invalid or expired.");
            return;
        }

        String cleanId = id;
        if (cleanId.endsWith(".mp4")) {
            cleanId = cleanId.substring(0, cleanId.length() - 4);
        }

        String videoUrl = contentService.getRawVideoUrl(cleanId);
        if (videoUrl == null || videoUrl.isEmpty()) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        java.net.URL url = new java.net.URL(videoUrl);
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        List<String> rangeHeaders = headers.get("range");
        if (rangeHeaders != null && !rangeHeaders.isEmpty()) {
            conn.setRequestProperty("Range", rangeHeaders.get(0));
        }

        int responseCode = conn.getResponseCode();
        response.setStatus(responseCode);

        String contentType = conn.getHeaderField("Content-Type");
        if (contentType != null) {
            response.setContentType(contentType);
        }

        String contentLength = conn.getHeaderField("Content-Length");
        if (contentLength != null) {
            response.setHeader("Content-Length", contentLength);
        }

        String contentRange = conn.getHeaderField("Content-Range");
        if (contentRange != null) {
            response.setHeader("Content-Range", contentRange);
        }

        response.setHeader("Accept-Ranges", "bytes");

        try (InputStream in = conn.getInputStream();
             OutputStream out = response.getOutputStream()) {
            byte[] buffer = new byte[4096];
            int bytesRead;
            while ((bytesRead = in.read(buffer)) != -1) {
                out.write(buffer, 0, bytesRead);
            }
        } catch (IOException e) {
            // Client might disconnect, ignore or log
        } finally {
            conn.disconnect();
        }
    }

}
