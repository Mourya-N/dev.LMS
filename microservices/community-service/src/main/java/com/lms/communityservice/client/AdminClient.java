package com.lms.communityservice.client;

import com.lms.communityservice.config.FeignClientConfig;
import com.lms.communityservice.dto.AdminDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "admin-service", configuration = FeignClientConfig.class)
public interface AdminClient {
    @GetMapping("/api/admins/internal/{adminId}")
    AdminDTO getAdminByIdInternal(@PathVariable("adminId") String id);
}
