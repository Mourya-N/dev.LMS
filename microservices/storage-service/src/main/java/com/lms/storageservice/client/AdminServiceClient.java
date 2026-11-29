package com.lms.storageservice.client;

import com.lms.storageservice.dto.OrganizationDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.List;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {

    @GetMapping("/api/organizations")
    List<OrganizationDTO> getAllOrganizations(@RequestHeader("Authorization") String token);
}
