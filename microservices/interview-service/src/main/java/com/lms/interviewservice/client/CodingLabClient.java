package com.lms.interviewservice.client;

import com.lms.interviewservice.config.FeignClientConfig;
import com.lms.interviewservice.dto.PracticeRunRequest;
import com.lms.interviewservice.dto.RunResultDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "coding-labs-service", configuration = FeignClientConfig.class)
public interface CodingLabClient {

    @PostMapping("/api/coding-labs/practice/run")
    RunResultDTO practiceRun(@RequestBody PracticeRunRequest request);
}
