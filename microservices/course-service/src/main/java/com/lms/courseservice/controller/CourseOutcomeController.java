package com.lms.courseservice.controller;

import com.lms.courseservice.dto.CourseOutcomeRequestDTO;
import com.lms.courseservice.dto.CourseOutcomeResponseDTO;
import com.lms.courseservice.service.CourseOutcomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses/outcomes")
@RequiredArgsConstructor
public class CourseOutcomeController {

    private final CourseOutcomeService service;

    @PostMapping
    public ResponseEntity<CourseOutcomeResponseDTO> create(@RequestBody CourseOutcomeRequestDTO request) {
        return ResponseEntity.ok(service.createOutcome(request));
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<List<CourseOutcomeResponseDTO>> getByCourse(@PathVariable String courseId) {
        return ResponseEntity.ok(service.getOutcomesByCourseId(courseId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CourseOutcomeResponseDTO> update(@PathVariable String id, @RequestBody CourseOutcomeRequestDTO request) {
        return ResponseEntity.ok(service.updateOutcome(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.deleteOutcome(id);
        return ResponseEntity.noContent().build();
    }
}
