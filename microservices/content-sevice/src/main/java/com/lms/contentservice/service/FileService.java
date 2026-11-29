package com.lms.contentservice.service;

import com.lms.contentservice.dto.FileResponseDTO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FileService  {
    FileResponseDTO uploadFile(String contentId, MultipartFile file); // upload and link to content
    List<FileResponseDTO> getFilesByContentId(String contentId);      // list all files for a content
    FileResponseDTO getFileById(String fileId);                       // get details of one file
    void deleteFile(String fileId);                                   // delete file and metadata
}
