package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import com.lms.courseservice.dto.TaskCloneDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "assignment-service", configuration = FeignClientConfig.class)
public interface AssignmentServiceClient {

    @GetMapping("/api/assignments/tasks/course/{courseId}")
    List<TaskCloneDTO> getTasksByCourse(@PathVariable("courseId") String courseId,
                                         @RequestParam(value = "onlyPublished", defaultValue = "false") boolean onlyPublished);

    @PostMapping("/api/assignments/tasks/clone")
    TaskCloneDTO cloneTask(@RequestBody TaskCloneDTO dto);
}
