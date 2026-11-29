package com.lms.contentservice.controller;

import com.lms.contentservice.dto.FileResponseDTO;
import com.lms.contentservice.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.nio.file.Path;
import java.nio.file.Paths;


import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    //  Upload a file for a specific contentId
    @PostMapping("/upload/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<FileResponseDTO> uploadFile(
            @PathVariable String contentId,
            @RequestParam("file") MultipartFile file) {
        FileResponseDTO response = fileService.uploadFile(contentId, file);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    //  Get all files for a given contentId
    @GetMapping("/content/{contentId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<List<FileResponseDTO>> getFilesByContentId(@PathVariable String contentId) {
        List<FileResponseDTO> files = fileService.getFilesByContentId(contentId);
        return ResponseEntity.ok(files);
    }

    //  Get a single file by fileId
    @GetMapping("/{fileId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN','USER')")
    public ResponseEntity<FileResponseDTO> getFileById(@PathVariable String fileId) {
        FileResponseDTO file = fileService.getFileById(fileId);
        return ResponseEntity.ok(file);
    }

    //  Delete a file by ID
    @DeleteMapping("/{fileId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteFile(@PathVariable String fileId) {
        fileService.deleteFile(fileId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{fileId}/download")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileId) {
        FileResponseDTO fileDTO = fileService.getFileById(fileId);
        try {
            Path path = Paths.get(fileDTO.getFileUrl().replaceFirst("^/", "")); // remove leading slash
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) throw new RuntimeException("File not found");

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileDTO.getFileName() + "\"")
                    .contentLength(fileDTO.getFileSize())
                    .contentType(MediaType.parseMediaType(fileDTO.getFileType()))
                    .body(resource);
        } catch (Exception e) {
            throw new RuntimeException("Download failed: " + e.getMessage(), e);
        }
    }

    @GetMapping("/{fileId}/preview")
    public ResponseEntity<Resource> previewFile(@PathVariable String fileId) {
        FileResponseDTO fileDTO = fileService.getFileById(fileId);
        try {
            Path path = Paths.get(fileDTO.getFileUrl().replaceFirst("^/", ""));
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) throw new RuntimeException("File not found");

            return ResponseEntity.ok()
                    .contentLength(fileDTO.getFileSize())
                    .contentType(MediaType.parseMediaType(fileDTO.getFileType()))
                    .body(resource);
        } catch (Exception e) {
            throw new RuntimeException("Preview failed: " + e.getMessage(), e);
        }
    }

}
