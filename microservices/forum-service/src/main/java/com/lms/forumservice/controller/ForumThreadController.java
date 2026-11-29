package com.lms.forumservice.controller;

import com.lms.forumservice.dto.request.ForumThreadRequestDto;
import com.lms.forumservice.dto.response.ForumThreadResponseDto;
import com.lms.forumservice.model.ForumThread;
import com.lms.forumservice.service.ForumThreadService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/forum/threads")
public class ForumThreadController {


    public ForumThreadController(ForumThreadService threadService) {
        this.threadService = threadService;
    }

    private final ForumThreadService threadService;

    @PostMapping
    public ResponseEntity<ForumThreadResponseDto> createThread(
            @Valid @RequestBody ForumThreadRequestDto requestDTO) {

        ForumThreadResponseDto response = threadService.createThread(
                requestDTO.getTitle(),
                requestDTO.getContent(),
                requestDTO.getCreatedById(),
                requestDTO.getTagNames()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    private ForumThreadResponseDto toResponseDTO(ForumThread thread) {
        return ForumThreadResponseDto.builder()
                .id(thread.getId())
                .title(thread.getTitle())
                .content(thread.getContent())
                .createdById(thread.getCreatedById())
                .createdByName(null)
                .profilePictureUrl(null)
                .createdAt(thread.getCreatedAt())
                .build();

    }

    @GetMapping
    public ResponseEntity<List<ForumThreadResponseDto>> getAllThreads() {
        return ResponseEntity.ok(threadService.getAllThreads());
    }


    @PutMapping("/{id}")
    public ResponseEntity<ForumThreadResponseDto> updateThread(
            @PathVariable Long id,
            @Valid @RequestBody ForumThreadRequestDto requestDTO) {

        ForumThread updated = threadService.updateThread(id, requestDTO);
        return ResponseEntity.ok(toResponseDTO(updated));
    }

    @PutMapping("/{id}/view")
    public ResponseEntity<Void> incrementView(@PathVariable Long id) {
        threadService.incrementView(id);
        return ResponseEntity.ok().build();
    }



    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteThread(
            @PathVariable Long id,
            @RequestParam Long userId) {

        threadService.deleteThread(id, userId);
        return ResponseEntity.noContent().build();
    }

}

