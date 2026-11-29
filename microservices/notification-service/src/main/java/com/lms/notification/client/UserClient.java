package com.lms.notification.client;

import com.lms.notification.dto.StudentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "user-service")
public interface UserClient {
    
    @GetMapping("/api/users/course/{courseId}/students")
    List<StudentDto> getStudentsByCourse(@PathVariable("courseId") String courseId);

    @GetMapping("/api/users/{userId}")
    StudentDto getUserById(@PathVariable("userId") Long userId);

    @GetMapping("/api/users/organization/{organizationId}")
    List<StudentDto> getUsersByOrganization(@PathVariable("organizationId") String organizationId);
}
