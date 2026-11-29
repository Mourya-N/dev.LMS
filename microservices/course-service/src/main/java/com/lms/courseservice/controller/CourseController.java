package com.lms.courseservice.controller;

import com.lms.courseservice.dto.BulkCourseUploadResponseDTO;
import com.lms.courseservice.dto.CloneCourseRequestDTO;
import com.lms.courseservice.dto.CourseRequestDTO;
import com.lms.courseservice.dto.CourseResponseDTO;
import com.lms.courseservice.dto.CourseStudentDTO;
import com.lms.courseservice.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping("/test")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Testing of /api/courses successful");
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CourseResponseDTO> createCourse(@RequestBody CourseRequestDTO dto) {
        return ResponseEntity.ok(courseService.createCourse(dto));
    }

    @PostMapping("/bulk-upload")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<BulkCourseUploadResponseDTO> bulkUploadCourses(
            @RequestParam("file") MultipartFile file,
            @RequestParam("organizationId") String organizationId,
            @RequestParam("createdByAdminId") String createdByAdminId) {
        return ResponseEntity.ok(
                courseService.bulkUploadCourses(file, organizationId, createdByAdminId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CourseResponseDTO> updateCourse(@PathVariable String id, @RequestBody CourseRequestDTO dto) {
        return ResponseEntity.ok(courseService.updateCourse(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable String id) {
        courseService.softDeleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CourseResponseDTO> publishCourse(@PathVariable String id) {
        return ResponseEntity.ok(courseService.publishCourse(id));
    }

    @PutMapping("/{id}/unpublish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CourseResponseDTO> unpublishCourse(@PathVariable String id) {
        return ResponseEntity.ok(courseService.unpublishCourse(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponseDTO> getCourseById(@PathVariable String id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<CourseResponseDTO>> getCoursesByCategory(@PathVariable String category) {
        return ResponseEntity.ok(courseService.getCoursesByCategory(category));
    }

    @GetMapping("/org/{orgId}")
    public ResponseEntity<List<CourseResponseDTO>> getByOrg(@PathVariable String orgId) {
        return ResponseEntity.ok(courseService.getCoursesByOrg(orgId));
    }

    @GetMapping("/published")
    public ResponseEntity<List<CourseResponseDTO>> getPublishedCourses() {
        return ResponseEntity.ok(courseService.getAllPublishedCourses());
    }

    @GetMapping("/all")
    public ResponseEntity<List<CourseResponseDTO>> getAllActiveCourses() {
        return ResponseEntity.ok(courseService.getAllActiveCourses());
    }

    // =========================================================================
    // CLONE COURSE
    // =========================================================================
    @PostMapping("/clone")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<CourseResponseDTO> cloneCourse(@RequestBody CloneCourseRequestDTO dto) {
        return ResponseEntity.ok(courseService.cloneCourse(dto));
    }

    // =========================================================================
    // COURSE STUDENTS
    // =========================================================================
    @GetMapping("/{id}/students")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<List<CourseStudentDTO>> getCourseStudents(@PathVariable String id) {
        return ResponseEntity.ok(courseService.getCourseStudents(id));
    }

    @DeleteMapping("/{id}/students/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Void> unenrollStudent(
            @PathVariable String id,
            @PathVariable Long userId) {
        courseService.unenrollStudentFromCourse(userId, id);
        return ResponseEntity.noContent().build();
    }
}
