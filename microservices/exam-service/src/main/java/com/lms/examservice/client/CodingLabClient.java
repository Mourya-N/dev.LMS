package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import com.lms.examservice.dto.PracticeRunRequest;
import com.lms.examservice.dto.RunResultDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "coding-labs-service", configuration = FeignClientConfig.class)
public interface CodingLabClient {

    @PostMapping("/api/coding-labs/practice/run")
    RunResultDTO practiceRun(@RequestBody PracticeRunRequest request);
}
