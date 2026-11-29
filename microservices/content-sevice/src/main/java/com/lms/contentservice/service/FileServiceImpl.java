package com.lms.contentservice.service;

import com.lms.contentservice.dto.FileResponseDTO;
import com.lms.contentservice.model.File;
import com.lms.contentservice.repository.FileRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    private final FileRepository fileRepository;

    // Store to local filesystem (you can change this to S3 or Cloudflare later)
    @Value("${file.upload-dir:uploads/}")
    private String uploadDir;

    @Override
    public FileResponseDTO uploadFile(String contentId, MultipartFile file) {
        try {
            // Generate unique file name
            String fileId = UUID.randomUUID().toString();
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                    : "";

            String storedFileName = fileId + fileExtension;
            String storagePath = Paths.get(uploadDir, storedFileName).toString();

            // Save to disk (optional: replace this with cloud upload)
            java.io.File destination = new java.io.File(storagePath);
            destination.getParentFile().mkdirs();
            try (FileOutputStream fos = new FileOutputStream(destination)) {
                fos.write(file.getBytes());
            }

            // Save metadata to DB
            File savedFile = fileRepository.save(
                    File.builder()
                            .id(fileId)
                            .contentId(contentId)
                            .fileName(originalFilename)
                            .fileType(file.getContentType())
                            .fileSize(file.getSize())
                            .fileUrl("/" + storagePath.replace("\\", "/")) // e.g. /uploads/xyz.pdf
                            .build()
            );

            return mapToDTO(savedFile);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file: " + e.getMessage(), e);
        }
    }

    @Override
    public List<FileResponseDTO> getFilesByContentId(String contentId) {
        return fileRepository.findByContentId(contentId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public FileResponseDTO getFileById(String fileId) {
        File file = fileRepository.findById(fileId)
                .orElseThrow(() -> new EntityNotFoundException("File not found with ID: " + fileId));
        return mapToDTO(file);
    }

    @Override
    public void deleteFile(String fileId) {
        File file = fileRepository.findById(fileId)
                .orElseThrow(() -> new EntityNotFoundException("File not found with ID: " + fileId));

        // Delete physical file (optional)
        java.io.File localFile = new java.io.File(file.getFileUrl());
        if (localFile.exists()) {
            localFile.delete();
        }

        fileRepository.deleteById(fileId);
    }

    private FileResponseDTO mapToDTO(File file) {
        return FileResponseDTO.builder()
                .id(file.getId())
                .contentId(file.getContentId())
                .fileName(file.getFileName())
                .fileType(file.getFileType())
                .fileSize(file.getFileSize())
                .fileUrl(file.getFileUrl())
                .uploadedAt(file.getUploadedAt())
                .build();
    }
}
