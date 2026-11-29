package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseInstructorRequestDTO;
import com.lms.courseservice.dto.CourseInstructorResponseDTO;

import java.util.List;

public interface CourseInstructorService {
    CourseInstructorResponseDTO createInstructor(CourseInstructorRequestDTO request);
    List<CourseInstructorResponseDTO> getInstructorsByCourseId(String courseId);
    CourseInstructorResponseDTO updateInstructor(String instructorId, CourseInstructorRequestDTO request);
    void deleteInstructor(String instructorId);
}
