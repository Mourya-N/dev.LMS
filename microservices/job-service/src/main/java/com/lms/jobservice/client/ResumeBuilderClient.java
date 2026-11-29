package com.lms.jobservice.client;

import com.lms.jobservice.dto.ResumeDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "resume-builder-service", path = "/api/resumes")
public interface ResumeBuilderClient {

    @GetMapping("/user/{userId}")
    List<ResumeDto> getResumesByUser(@PathVariable("userId") String userId);

    @GetMapping("/{id}/download")
    byte[] downloadResumePdf(@PathVariable("id") String id);
}
