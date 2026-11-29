package com.lms.reportingservice.client;

import com.lms.reportingservice.config.FeignClientConfig;
import com.lms.reportingservice.dto.ExamResultResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "exam-service", configuration = FeignClientConfig.class)
public interface ExamClient {

    @GetMapping("/api/exams/result/{userId}")
    List<ExamResultResponseDTO> getUserExamResults(@PathVariable("userId") Long userId);
}
