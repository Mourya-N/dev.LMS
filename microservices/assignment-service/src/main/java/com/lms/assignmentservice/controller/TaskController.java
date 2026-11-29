package com.lms.assignmentservice.controller;

import com.lms.assignmentservice.dto.TaskDTO;
import com.lms.assignmentservice.dto.TaskSubmissionDTO;
import com.lms.assignmentservice.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/assignments/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    // ADMIN ENDPOINTS
    @PostMapping(consumes = {"multipart/form-data"})
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> createTask(
            @RequestParam("courseId") String courseId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "url", required = false) String url,
            @RequestParam("totalMarks") Double totalMarks,
            @RequestParam(value = "xp", required = false) Integer xp,
            @RequestParam("dueDate") String dueDate,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return ResponseEntity.ok(taskService.createTask(courseId, title, description, url, totalMarks, xp, dueDate, file));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<TaskDTO>> getTasks(
            @PathVariable String courseId,
            @RequestParam(value = "onlyPublished", defaultValue = "false") boolean onlyPublished) {
        return ResponseEntity.ok(taskService.getTasksByCourseId(courseId, onlyPublished));
    }

    @PutMapping("/publish/{taskId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> publishTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskService.publishTask(taskId));
    }

    @GetMapping("/{taskId}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> getTaskById(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskService.getTaskById(taskId));
    }

    @GetMapping("/{taskId}/submissions")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<TaskSubmissionDTO>> getSubmissions(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskService.getSubmissionsByTaskId(taskId));
    }

    // STUDENT ENDPOINTS
    @PostMapping(value = "/submit", consumes = {"multipart/form-data"})
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskSubmissionDTO> submitTask(
            @RequestParam("taskId") Long taskId,
            @RequestParam("studentId") String studentId,
            @RequestParam("studentName") String studentName,
            @RequestParam("studentEmail") String studentEmail,
            @RequestParam("completedDescription") String completedDescription,
            @RequestParam(value = "githubRepo", required = false) String githubRepo,
            @RequestParam(value = "liveProjectUrl", required = false) String liveProjectUrl,
            @RequestParam(value = "driveLink", required = false) String driveLink,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return ResponseEntity.ok(taskService.submitTask(taskId, studentId, studentName, studentEmail, completedDescription, githubRepo, liveProjectUrl, driveLink, file));
    }

    @GetMapping("/{taskId}/student-submission/{studentId}")
    @PreAuthorize("hasAnyRole('USER', 'ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskSubmissionDTO> getStudentSubmission(
            @PathVariable Long taskId,
            @PathVariable String studentId) {
        return ResponseEntity.ok(taskService.getSubmissionByTaskIdAndStudentId(taskId, studentId));
    }

    @GetMapping("/{taskId}/download")
    public ResponseEntity<org.springframework.core.io.Resource> downloadTaskFile(@PathVariable Long taskId) {
        TaskDTO task = taskService.getTaskById(taskId);
        if (task.getFilePath() == null) {
            return ResponseEntity.notFound().build();
        }
        try {
            java.nio.file.Path path = java.nio.file.Paths.get(task.getFilePath().replaceFirst("^/", ""));
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(path.toUri());
            if (!resource.exists()) return ResponseEntity.notFound().build();

            String fileName = path.getFileName().toString();
            return ResponseEntity.ok()
                    .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .body(resource);
        } catch (Exception e) {
            throw new RuntimeException("Download failed: " + e.getMessage(), e);
        }
    }

    @GetMapping("/submissions/{submissionId}/download")
    public ResponseEntity<org.springframework.core.io.Resource> downloadSubmissionFile(@PathVariable Long submissionId) {
        TaskSubmissionDTO sub = taskService.getSubmissionById(submissionId);
        if (sub.getFilePath() == null) {
            return ResponseEntity.notFound().build();
        }
        try {
            java.nio.file.Path path = java.nio.file.Paths.get(sub.getFilePath().replaceFirst("^/", ""));
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(path.toUri());
            if (!resource.exists()) return ResponseEntity.notFound().build();

            String fileName = path.getFileName().toString();
            return ResponseEntity.ok()
                    .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .body(resource);
        } catch (Exception e) {
            throw new RuntimeException("Download failed: " + e.getMessage(), e);
        }
    }

    @PutMapping("/unpublish/{taskId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> unpublishTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(taskService.unpublishTask(taskId));
    }

    @DeleteMapping("/{taskId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Void> deleteTask(@PathVariable Long taskId) {
        taskService.deleteTask(taskId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(value = "/{taskId}", consumes = {"multipart/form-data"})
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> updateTask(
            @PathVariable Long taskId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "url", required = false) String url,
            @RequestParam("totalMarks") Double totalMarks,
            @RequestParam(value = "xp", required = false) Integer xp,
            @RequestParam("dueDate") String dueDate,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return ResponseEntity.ok(taskService.updateTask(taskId, title, description, url, totalMarks, xp, dueDate, file));
    }

    @PutMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskSubmissionDTO> gradeSubmission(
            @PathVariable Long submissionId,
            @RequestParam("allocatedMarks") Double allocatedMarks) {
        return ResponseEntity.ok(taskService.gradeSubmission(submissionId, allocatedMarks));
    }

    @PostMapping("/clone")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<TaskDTO> cloneTask(@RequestBody TaskDTO dto) {
        return ResponseEntity.ok(taskService.cloneTask(dto));
    }
}
