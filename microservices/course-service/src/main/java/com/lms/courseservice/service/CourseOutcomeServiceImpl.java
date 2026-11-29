package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseOutcomeRequestDTO;
import com.lms.courseservice.dto.CourseOutcomeResponseDTO;
import com.lms.courseservice.model.CourseOutcome;
import com.lms.courseservice.repository.CourseOutcomeRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseOutcomeServiceImpl implements CourseOutcomeService {

    private final CourseOutcomeRepository repository;

    @Override
    public CourseOutcomeResponseDTO createOutcome(CourseOutcomeRequestDTO request) {
        CourseOutcome outcome = CourseOutcome.builder()
                .id(UUID.randomUUID().toString())
                .courseId(request.getCourseId())
                .description(request.getDescription())
                .sequenceNumber(request.getSequenceNumber())
                .build();
        return mapToDTO(repository.save(outcome));
    }

    @Override
    public List<CourseOutcomeResponseDTO> getOutcomesByCourseId(String courseId) {
        return repository.findByCourseIdOrderBySequenceNumberAsc(courseId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseOutcomeResponseDTO updateOutcome(String id, CourseOutcomeRequestDTO request) {
        CourseOutcome outcome = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Outcome not found"));
        outcome.setDescription(request.getDescription());
        outcome.setSequenceNumber(request.getSequenceNumber());
        return mapToDTO(repository.save(outcome));
    }

    @Override
    public void deleteOutcome(String id) {
        repository.deleteById(id);
    }

    private CourseOutcomeResponseDTO mapToDTO(CourseOutcome o) {
        return CourseOutcomeResponseDTO.builder()
                .id(o.getId())
                .courseId(o.getCourseId())
                .description(o.getDescription())
                .sequenceNumber(o.getSequenceNumber())
                .createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt())
                .build();
    }
}
