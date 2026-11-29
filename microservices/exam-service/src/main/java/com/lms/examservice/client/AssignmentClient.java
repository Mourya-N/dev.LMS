package com.lms.examservice.client;

import com.lms.examservice.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "assignment-service", configuration = FeignClientConfig.class)
public interface AssignmentClient {

    @GetMapping("/api/assignments/question-bank-ids")
    List<Long> getAssignmentQuestionBankIds();
}
