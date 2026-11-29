package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.*;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "assignment-service", configuration = FeignClientConfig.class)
public interface AssignmentClient {

    @GetMapping("/api/assignments/tasks/course/{courseId}")
    List<TaskDTO> getTasksByCourseId(@PathVariable("courseId") String courseId, @RequestParam("onlyPublished") boolean onlyPublished);

    @GetMapping("/api/assignments/questions/by-contents")
    List<AssignmentQuestionDTO> getQuestionsByContentIds(@RequestParam("contentIds") List<String> contentIds);

    @GetMapping("/api/assignments/tasks/{taskId}/submissions")
    List<TaskSubmissionDTO> getSubmissions(@PathVariable("taskId") Long taskId);

    @GetMapping("/api/assignments/attempts/content/{contentId}")
    List<AssignmentAttemptResponseDTO> getAttemptsByContentId(@PathVariable("contentId") String contentId);

    @GetMapping("/api/assignments/questions/admin/{contentId}")
    List<AssignmentQuestionDTO> getQuestionsForAdmin(@PathVariable("contentId") String contentId);

    @GetMapping("/api/assignments/tasks/{taskId}")
    TaskDTO getTaskById(@PathVariable("taskId") Long taskId);
}
