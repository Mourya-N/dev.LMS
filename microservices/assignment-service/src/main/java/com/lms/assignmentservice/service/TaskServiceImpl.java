package com.lms.assignmentservice.service;

import com.lms.assignmentservice.dto.TaskDTO;
import com.lms.assignmentservice.dto.TaskSubmissionDTO;
import com.lms.assignmentservice.client.UserClient;
import com.lms.assignmentservice.model.Task;
import com.lms.assignmentservice.model.TaskSubmission;
import com.lms.assignmentservice.repository.TaskRepository;
import com.lms.assignmentservice.repository.TaskSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final UserClient userClient;

    @Value("${file.upload-dir:uploads/}")
    private String uploadDir;

    private String saveFileToDisk(MultipartFile file) {
        if (file == null || file.isEmpty()) return null;
        try {
            String fileId = UUID.randomUUID().toString();
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                    : "";

            String storedFileName = fileId + fileExtension;
            String storagePath = Paths.get(uploadDir, storedFileName).toString();

            File destination = new File(storagePath);
            destination.getParentFile().mkdirs();
            try (FileOutputStream fos = new FileOutputStream(destination)) {
                fos.write(file.getBytes());
            }
            return "/" + storagePath.replace("\\", "/");
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file: " + e.getMessage(), e);
        }
    }

    @Override
    public TaskDTO createTask(String courseId, String title, String description, String url, Double totalMarks, Integer xp, String dueDate, MultipartFile file) {
        String filePath = saveFileToDisk(file);
        Task task = Task.builder()
                .courseId(courseId)
                .title(title)
                .description(description)
                .url(url)
                .filePath(filePath)
                .totalMarks(totalMarks)
                .xp(xp != null ? xp : 100)
                .dueDate(dueDate)
                .published(false)
                .build();
        Task saved = taskRepository.save(task);
        return mapToDTO(saved);
    }

    @Override
    public List<TaskDTO> getTasksByCourseId(String courseId, boolean onlyPublished) {
        List<Task> tasks = taskRepository.findByCourseId(courseId);
        
        // Auto-unpublish check for past due dates
        java.time.LocalDate today = java.time.LocalDate.now();
        for (Task task : tasks) {
            try {
                if (task.getDueDate() != null) {
                    java.time.LocalDate due = java.time.LocalDate.parse(task.getDueDate());
                    if (due.isBefore(today) && task.isPublished()) {
                        task.setPublished(false);
                        taskRepository.save(task);
                    }
                }
            } catch (Exception e) {
                // Ignore parsing exceptions for safe fallback
            }
        }

        if (onlyPublished) {
            return tasks.stream()
                    .filter(Task::isPublished)
                    .map(this::mapToDTO)
                    .collect(Collectors.toList());
        }
        return tasks.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public TaskDTO publishTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        task.setPublished(true);
        Task saved = taskRepository.save(task);
        return mapToDTO(saved);
    }

    @Override
    public TaskDTO getTaskById(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        return mapToDTO(task);
    }

    @Override
    public TaskSubmissionDTO submitTask(Long taskId, String studentId, String studentName, String studentEmail, String completedDescription, String githubRepo, String liveProjectUrl, String driveLink, MultipartFile file) {
        String filePath = saveFileToDisk(file);
        
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        int taskXp = task.getXp() != null ? task.getXp() : 0;
        
        TaskSubmission submission = taskSubmissionRepository.findByTaskIdAndStudentId(taskId, studentId)
                .orElse(null);

        int oldXpEarned = 0;
        if (submission != null) {
            submission.setStudentName(studentName);
            submission.setStudentEmail(studentEmail);
            submission.setCompletedDescription(completedDescription);
            if (filePath != null) {
                submission.setFilePath(filePath);
            }
            submission.setGithubRepo(githubRepo);
            submission.setLiveProjectUrl(liveProjectUrl);
            submission.setDriveLink(driveLink);
            oldXpEarned = submission.getXpEarned() != null ? submission.getXpEarned() : 0;
        } else {
            submission = TaskSubmission.builder()
                    .taskId(taskId)
                    .studentId(studentId)
                    .studentName(studentName)
                    .studentEmail(studentEmail)
                    .completedDescription(completedDescription)
                    .filePath(filePath)
                    .githubRepo(githubRepo)
                    .liveProjectUrl(liveProjectUrl)
                    .driveLink(driveLink)
                    .build();
        }

        int newXpEarned = taskXp;
        submission.setXpEarned(newXpEarned);

        TaskSubmission saved = taskSubmissionRepository.save(submission);

        try {
            userClient.updateUserXp(Long.parseLong(studentId), newXpEarned - oldXpEarned);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(TaskServiceImpl.class).error("Failed to update user XP in user-service via Feign: {}", e.getMessage());
        }

        return mapToSubmissionDTO(saved);
    }

    @Override
    public List<TaskSubmissionDTO> getSubmissionsByTaskId(Long taskId) {
        return taskSubmissionRepository.findByTaskId(taskId)
                .stream()
                .map(this::mapToSubmissionDTO)
                .collect(Collectors.toList());
    }

    @Override
    public TaskSubmissionDTO getSubmissionByTaskIdAndStudentId(Long taskId, String studentId) {
        return taskSubmissionRepository.findByTaskIdAndStudentId(taskId, studentId)
                .map(this::mapToSubmissionDTO)
                .orElse(null);
    }

    @Override
    public TaskSubmissionDTO getSubmissionById(Long submissionId) {
        TaskSubmission sub = taskSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with ID: " + submissionId));
        return mapToSubmissionDTO(sub);
    }

    private TaskDTO mapToDTO(Task task) {
        return TaskDTO.builder()
                .id(task.getId())
                .courseId(task.getCourseId())
                .title(task.getTitle())
                .description(task.getDescription())
                .url(task.getUrl())
                .filePath(task.getFilePath())
                .totalMarks(task.getTotalMarks())
                .xp(task.getXp())
                .dueDate(task.getDueDate())
                .published(task.isPublished())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }

    private TaskSubmissionDTO mapToSubmissionDTO(TaskSubmission sub) {
        return TaskSubmissionDTO.builder()
                .id(sub.getId())
                .taskId(sub.getTaskId())
                .studentId(sub.getStudentId())
                .studentName(sub.getStudentName())
                .studentEmail(sub.getStudentEmail())
                .completedDescription(sub.getCompletedDescription())
                .filePath(sub.getFilePath())
                .githubRepo(sub.getGithubRepo())
                .liveProjectUrl(sub.getLiveProjectUrl())
                .driveLink(sub.getDriveLink())
                .allocatedMarks(sub.getAllocatedMarks())
                .xpEarned(sub.getXpEarned())
                .submittedAt(sub.getSubmittedAt())
                .build();
    }

    @Override
    public TaskDTO unpublishTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        task.setPublished(false);
        Task saved = taskRepository.save(task);
        return mapToDTO(saved);
    }

    @Override
    public void deleteTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        List<TaskSubmission> submissions = taskSubmissionRepository.findByTaskId(taskId);
        taskSubmissionRepository.deleteAll(submissions);
        taskRepository.delete(task);
    }

    @Override
    public TaskDTO updateTask(Long taskId, String title, String description, String url, Double totalMarks, Integer xp, String dueDate, MultipartFile file) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
        
        task.setTitle(title);
        task.setDescription(description);
        task.setUrl(url);
        task.setTotalMarks(totalMarks);
        if (xp != null) {
            task.setXp(xp);
        }
        task.setDueDate(dueDate);
        
        if (file != null && !file.isEmpty()) {
            String filePath = saveFileToDisk(file);
            task.setFilePath(filePath);
        }
        
        Task saved = taskRepository.save(task);
        return mapToDTO(saved);
    }

    @Override
    public TaskSubmissionDTO gradeSubmission(Long submissionId, Double allocatedMarks) {
        TaskSubmission sub = taskSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with ID: " + submissionId));
        
        Task task = taskRepository.findById(sub.getTaskId())
                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + sub.getTaskId()));
        
        double marksRatio = (task.getTotalMarks() != null && task.getTotalMarks() > 0)
                ? (allocatedMarks / task.getTotalMarks()) : 0.0;
        
        int taskXp = task.getXp() != null ? task.getXp() : 0;
        int newXpEarned = (int) Math.round(marksRatio * taskXp);
        
        int oldXpEarned = sub.getXpEarned() != null ? sub.getXpEarned() : 0;
        sub.setXpEarned(newXpEarned);
        sub.setAllocatedMarks(allocatedMarks);
        
        TaskSubmission saved = taskSubmissionRepository.save(sub);
        
        try {
            userClient.updateUserXp(Long.parseLong(sub.getStudentId()), newXpEarned - oldXpEarned);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(TaskServiceImpl.class).error("Failed to update user XP in user-service via Feign client: {}", e.getMessage());
        }
        
        return mapToSubmissionDTO(saved);
    }

    @Override
    public TaskDTO cloneTask(TaskDTO dto) {
        Task task = Task.builder()
                .courseId(dto.getCourseId())
                .title(dto.getTitle())
                .description(dto.getDescription())
                .url(dto.getUrl())
                .filePath(dto.getFilePath())
                .totalMarks(dto.getTotalMarks())
                .xp(dto.getXp() != null ? dto.getXp() : 100)
                .dueDate(dto.getDueDate())
                .published(dto.isPublished())
                .build();
        Task saved = taskRepository.save(task);
        return mapToDTO(saved);
    }
}
