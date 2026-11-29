package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.EnrollmentResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "enrollment-service", configuration = FeignClientConfig.class)
public interface EnrollmentClient {

    @GetMapping("/api/enrollments/user/{userId}")
    List<EnrollmentResponseDTO> getUserEnrollments(@PathVariable("userId") Long userId);
}
