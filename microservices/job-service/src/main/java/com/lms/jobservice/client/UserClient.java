package com.lms.jobservice.client;

import com.lms.jobservice.dto.StudentResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;

@FeignClient(name = "user-service", path = "/api/users")
public interface UserClient {

    @GetMapping("/students")
    List<StudentResponseDto> getAllStudents();
}
