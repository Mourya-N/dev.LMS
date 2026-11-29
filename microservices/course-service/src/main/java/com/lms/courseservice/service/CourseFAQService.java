package com.lms.courseservice.service;

import com.lms.courseservice.dto.BulkFAQUploadResponseDTO;
import com.lms.courseservice.dto.CourseFAQRequestDTO;
import com.lms.courseservice.dto.CourseFAQResponseDTO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CourseFAQService {
    CourseFAQResponseDTO createFAQ(CourseFAQRequestDTO request);
    List<CourseFAQResponseDTO> getFAQsByCourseId(String courseId);
    CourseFAQResponseDTO updateFAQ(String faqId, CourseFAQRequestDTO request);
    void deleteFAQ(String faqId);
    BulkFAQUploadResponseDTO bulkUploadFAQs(String courseId, MultipartFile file);

}
