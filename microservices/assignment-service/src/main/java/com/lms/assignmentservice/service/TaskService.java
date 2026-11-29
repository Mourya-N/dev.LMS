package com.lms.assignmentservice.service;

import com.lms.assignmentservice.dto.TaskDTO;
import com.lms.assignmentservice.dto.TaskSubmissionDTO;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface TaskService {
    TaskDTO createTask(String courseId, String title, String description, String url, Double totalMarks, Integer xp, String dueDate, MultipartFile file);
    List<TaskDTO> getTasksByCourseId(String courseId, boolean onlyPublished);
    TaskDTO publishTask(Long taskId);
    TaskDTO getTaskById(Long taskId);
    TaskSubmissionDTO submitTask(Long taskId, String studentId, String studentName, String studentEmail, String completedDescription, String githubRepo, String liveProjectUrl, String driveLink, MultipartFile file);
    List<TaskSubmissionDTO> getSubmissionsByTaskId(Long taskId);
    TaskSubmissionDTO getSubmissionByTaskIdAndStudentId(Long taskId, String studentId);
    TaskSubmissionDTO getSubmissionById(Long submissionId);
    
    TaskDTO unpublishTask(Long taskId);
    void deleteTask(Long taskId);
    TaskDTO updateTask(Long taskId, String title, String description, String url, Double totalMarks, Integer xp, String dueDate, MultipartFile file);
    TaskSubmissionDTO gradeSubmission(Long submissionId, Double allocatedMarks);
    TaskDTO cloneTask(TaskDTO dto);
}
