package com.lms.jobservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

@FeignClient(name = "storage-service", path = "/api/storage")
public interface StorageClient {

    @PostMapping(value = "/cloudinary/upload-resume-bytes")
    Map<String, String> uploadResumeBytes(
            @RequestBody byte[] fileBytes,
            @RequestParam("fileName") String fileName);
}
