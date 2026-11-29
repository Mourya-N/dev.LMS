package com.lms.notification.client;

import com.lms.notification.dto.StudentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "community-service")
public interface CommunityClient {

    @GetMapping("/api/community/{communityId}/members")
    List<StudentDto> getCommunityMembers(@PathVariable("communityId") Long communityId);
}
