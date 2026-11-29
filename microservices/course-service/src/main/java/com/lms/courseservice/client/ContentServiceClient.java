package com.lms.courseservice.client;

import com.lms.courseservice.config.FeignClientConfig;
import com.lms.courseservice.dto.SectionCloneDTO;
import com.lms.courseservice.dto.ContentCloneDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "content-service", configuration = FeignClientConfig.class)
public interface ContentServiceClient {

    @GetMapping("/api/sections/course/{courseId}")
    List<SectionCloneDTO> getSectionsByCourse(@PathVariable("courseId") String courseId,
                                               @RequestParam(value = "onlyPublished", defaultValue = "false") boolean onlyPublished);

    @PostMapping("/api/sections")
    SectionCloneDTO createSection(@RequestBody SectionCloneDTO dto);

    @PutMapping("/api/sections/{id}/publish")
    SectionCloneDTO publishSection(@PathVariable("id") String id);

    @GetMapping("/api/contents/section/{sectionId}/all")
    List<ContentCloneDTO> getContentsBySectionAll(@PathVariable("sectionId") String sectionId);

    @GetMapping("/api/contents/course/{courseId}")
    List<ContentCloneDTO> getContentsByCourse(@PathVariable("courseId") String courseId);

    @PostMapping("/api/contents")
    ContentCloneDTO createContent(@RequestBody ContentCloneDTO dto);

    @PutMapping("/api/contents/{id}/publish")
    void publishContent(@PathVariable("id") String id);
}
