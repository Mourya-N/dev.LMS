package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseOutcomeRequestDTO;
import com.lms.courseservice.dto.CourseOutcomeResponseDTO;

import java.util.List;

public interface CourseOutcomeService {
    CourseOutcomeResponseDTO createOutcome(CourseOutcomeRequestDTO request);
    List<CourseOutcomeResponseDTO> getOutcomesByCourseId(String courseId);
    CourseOutcomeResponseDTO updateOutcome(String id, CourseOutcomeRequestDTO request);
    void deleteOutcome(String id);
}
