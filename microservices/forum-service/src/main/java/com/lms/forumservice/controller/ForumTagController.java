package com.lms.forumservice.controller;

import com.lms.forumservice.dto.response.ForumThreadResponseDto;
import com.lms.forumservice.model.ForumTag;
import com.lms.forumservice.service.ForumTagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/forum/tags")
public class ForumTagController {


    private final ForumTagService tagService;

      public ForumTagController(ForumTagService tagService) {
            this.tagService = tagService;
      }

    @GetMapping
    public ResponseEntity<List<ForumTag>> getAllTags() {
        return ResponseEntity.ok(tagService.getAllTags());
    }

    @GetMapping("/{tagName}/threads")
    public ResponseEntity<List<ForumThreadResponseDto>> getThreadsByTag(@PathVariable String tagName) {
        return tagService.getTagByName(tagName)
                .map(tag -> ResponseEntity.ok(
                        tag.getThreads().stream()
                                .map(thread -> ForumThreadResponseDto.builder()
                                        .id(thread.getId())
                                        .title(thread.getTitle())
                                        .content(thread.getContent())
                                        .createdById(thread.getCreatedById())
                                        .createdAt(thread.getCreatedAt())
                                        .build())
                                .toList()
                ))
                .orElse(ResponseEntity.notFound().build());
    }


}

