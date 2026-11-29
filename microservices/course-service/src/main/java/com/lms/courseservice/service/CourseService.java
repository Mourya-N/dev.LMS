package com.lms.courseservice.service;

import com.lms.courseservice.dto.BulkCourseUploadResponseDTO;
import com.lms.courseservice.dto.CloneCourseRequestDTO;
import com.lms.courseservice.dto.CourseRequestDTO;
import com.lms.courseservice.dto.CourseResponseDTO;
import com.lms.courseservice.dto.CourseStudentDTO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CourseService {

    CourseResponseDTO createCourse(CourseRequestDTO dto);
    CourseResponseDTO updateCourse(String courseId, CourseRequestDTO dto);
    void softDeleteCourse(String courseId);
    CourseResponseDTO publishCourse(String courseId);
    CourseResponseDTO unpublishCourse(String courseId);

    CourseResponseDTO getCourseById(String courseId);
    List<CourseResponseDTO> getCoursesByOrg(String orgId);
    List<CourseResponseDTO> getAllPublishedCourses();
    List<CourseResponseDTO> getAllActiveCourses();
    List<CourseResponseDTO> getCoursesByCategory(String category);
    BulkCourseUploadResponseDTO bulkUploadCourses(MultipartFile file, String organizationId, String createdByAdminId);

    // Clone course
    CourseResponseDTO cloneCourse(CloneCourseRequestDTO dto);

    // Course students management
    List<CourseStudentDTO> getCourseStudents(String courseId);
    void unenrollStudentFromCourse(Long userId, String courseId);
}

