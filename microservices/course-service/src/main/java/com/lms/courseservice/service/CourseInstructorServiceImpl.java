package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseInstructorRequestDTO;
import com.lms.courseservice.dto.CourseInstructorResponseDTO;
import com.lms.courseservice.model.CourseInstructor;
import com.lms.courseservice.repository.CourseInstructorRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseInstructorServiceImpl implements CourseInstructorService {

    private final CourseInstructorRepository instructorRepository;

    @Override
    public CourseInstructorResponseDTO createInstructor(CourseInstructorRequestDTO request) {
        CourseInstructor instructor = CourseInstructor.builder()
                .id(UUID.randomUUID().toString())
                .courseId(request.getCourseId())
                .name(request.getName())
                .bio(request.getBio())
                .profileImageUrl(request.getProfileImageUrl())
                .build();
        return mapToDTO(instructorRepository.save(instructor));
    }

    @Override
    public List<CourseInstructorResponseDTO> getInstructorsByCourseId(String courseId) {
        return instructorRepository.findByCourseId(courseId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseInstructorResponseDTO updateInstructor(String instructorId, CourseInstructorRequestDTO request) {
        CourseInstructor instructor = instructorRepository.findById(instructorId)
                .orElseThrow(() -> new EntityNotFoundException("Instructor not found"));

        instructor.setName(request.getName());
        instructor.setBio(request.getBio());
        instructor.setProfileImageUrl(request.getProfileImageUrl());
        return mapToDTO(instructorRepository.save(instructor));
    }

    @Override
    public void deleteInstructor(String instructorId) {
        CourseInstructor instructor = instructorRepository.findById(instructorId)
                .orElseThrow(() -> new EntityNotFoundException("Instructor not found"));
        instructorRepository.delete(instructor);
    }


    private CourseInstructorResponseDTO mapToDTO(CourseInstructor instructor) {
        return CourseInstructorResponseDTO.builder()
                .id(instructor.getId())
                .courseId(instructor.getCourseId())
                .name(instructor.getName())
                .bio(instructor.getBio())
                .profileImageUrl(instructor.getProfileImageUrl())
                .createdAt(instructor.getCreatedAt())
                .updatedAt(instructor.getUpdatedAt())
                .build();
    }
}
