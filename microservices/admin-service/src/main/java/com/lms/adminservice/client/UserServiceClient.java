
package com.lms.adminservice.client;


import com.lms.adminservice.config.FeignClientConfig;
import org.springframework.http.ResponseEntity;
import org.springframework.cloud.openfeign.FeignClient;
import com.lms.adminservice.dto.response.StudentDto;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@FeignClient(name = "user-service",configuration = FeignClientConfig.class)
public interface UserServiceClient {

    @PostMapping("api/users/bulk-create")
    ResponseEntity<List<StudentDto>> bulkCreateUsers(@RequestBody List<StudentDto> students);

    @PostMapping("api/users/save")
    ResponseEntity<StudentDto> createUsers(@RequestBody StudentDto student);

    @DeleteMapping("api/users/{userId}")
    ResponseEntity<Void> deleteUser(@PathVariable("userId") Long userId);
}
