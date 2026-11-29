package com.lms.forumservice.service;

import com.lms.forumservice.client.UserClient;
import com.lms.forumservice.dto.request.UserResponse;
import com.lms.forumservice.dto.request.ForumThreadRequestDto;
import com.lms.forumservice.dto.response.ForumThreadResponseDto;
import com.lms.forumservice.model.ForumTag;
import com.lms.forumservice.model.ForumThread;
import com.lms.forumservice.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ForumThreadService {

    private final ForumThreadRepository threadRepository;
    private final ForumReplyRepository replyRepository;
    private final ForumCommentRepository commentRepository;
    private final ForumVoteRepository voteRepository;
    private final ForumTagRepository tagRepository;
    private final UserClient client;

    @Autowired
    public ForumThreadService(ForumThreadRepository threadRepository,
                              ForumTagRepository tagRepository,
                              ForumReplyRepository replyRepository,
                              ForumCommentRepository commentRepository,
                              ForumVoteRepository voteRepository,
                              UserClient client) {
        this.threadRepository = threadRepository;
        this.replyRepository = replyRepository;
        this.commentRepository = commentRepository;
        this.tagRepository = tagRepository;
        this.voteRepository = voteRepository;
        this.client = client;
    }

    public ForumThreadResponseDto createThread(String title, String content, Long createdById ,List<String> tagNames) {
        log.info("entering in method");
        ForumThread thread = new ForumThread();
        thread.setTitle(title);
        thread.setContent(content);
        thread.setCreatedById(createdById);

log.info("entering in repo");
        ForumThread saved = threadRepository.save(thread);
        log.info("saved ");

        if (tagNames != null && !tagNames.isEmpty()) {
            Set<ForumTag> tags = tagNames.stream()
                    .map(name -> tagRepository.findByTagName(name)
                            .orElseGet(() -> {
                                ForumTag newTag = new ForumTag();
                                newTag.setTagName(name);
                                return tagRepository.save(newTag);
                            }))
                    .collect(Collectors.toSet());
            thread.setTags(tags);
        }

        log.info("saved thread with id {}", saved.getId());

        log.info("enter feign client"  );

        UserResponse user = client.getUserById(createdById);
        log.info("user  name {}, profile  {}", user.getName(), user.getProfilePictureUrl());

        return new ForumThreadResponseDto(
                saved.getId(),
                saved.getTitle(),
                saved.getContent(),
                saved.getCreatedById(),
                user.getName(),
                user.getProfilePictureUrl(),
                saved.getCreatedAt()
        );
    }

    public List<ForumThreadResponseDto> getAllThreads() {
        List<ForumThread> threads = threadRepository.findAll();

        return threads.stream()
                .map(thread -> ForumThreadResponseDto.builder()
                        .id(thread.getId())
                        .title(thread.getTitle())
                        .content(thread.getContent())
                        .createdById(thread.getCreatedById())
                        .createdAt(thread.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    public ForumThread updateThread(Long id, ForumThreadRequestDto dto) {
        ForumThread existing = threadRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Thread not found"));

        if (!existing.getCreatedById().equals(dto.getCreatedById())) {
            throw new RuntimeException("You are not allowed to update this thread");
        }

        existing.setTitle(dto.getTitle());
        existing.setContent(dto.getContent());
        return threadRepository.save(existing);
    }


    @Transactional
    public void incrementView(Long threadId) {
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new RuntimeException("Thread not found"));
        thread.setViews(thread.getViews() + 1);
        threadRepository.save(thread);
    }

    @Transactional
    public void deleteThread(Long threadId, Long userId) {
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new RuntimeException("Thread not found"));
        if (!thread.getCreatedById().equals(userId)) {
            throw new RuntimeException("You are not allowed to delete this thread");
        }
        List<Long> replyIds = replyRepository.findIdsByThreadId(threadId);
        if (!replyIds.isEmpty()) {
            commentRepository.deleteByReplyIds(replyIds);
        }
        replyRepository.deleteByThreadId(threadId);
        voteRepository.deleteByThreadId(threadId);
        threadRepository.delete(thread);
    }

}
