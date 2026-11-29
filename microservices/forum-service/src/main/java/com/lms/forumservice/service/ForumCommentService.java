package com.lms.forumservice.service;

import com.lms.forumservice.client.UserClient;
import com.lms.forumservice.dto.request.UserResponse;
import com.lms.forumservice.dto.request.ForumCommentRequestDto;
import com.lms.forumservice.dto.request.UserResponse;
import com.lms.forumservice.dto.response.ForumCommentResponseDto;
import com.lms.forumservice.model.ForumComment;
import com.lms.forumservice.model.ForumReply;
import com.lms.forumservice.repository.ForumCommentRepository;
import com.lms.forumservice.repository.ForumReplyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
public class ForumCommentService {

    private final ForumCommentRepository commentRepository;
    private final ForumReplyRepository replyRepository;
    private final UserClient userClient;

    public ForumCommentResponseDto addComment(Long replyId, ForumCommentRequestDto dto) {
        ForumReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found"));

        ForumComment comment = new ForumComment();
        comment.setContent(dto.getContent());
        comment.setCreatedById(dto.getCreatedById());
        comment.setReply(reply);

        ForumComment saved = commentRepository.save(comment);

        UserResponse userDto = userClient.getUserById(dto.getCreatedById());

        return ForumCommentResponseDto.builder()
                .id(saved.getId())
                .content(saved.getContent())
                .createdById(dto.getCreatedById())
                .createdByName(userDto.getName())
                .profilePictureUrl(userDto.getProfilePictureUrl())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    public List<ForumCommentResponseDto> getCommentsByReply(Long replyId) {
        List<ForumComment> comments = commentRepository.findByReply_Id(replyId);

        return comments.stream().map(c -> {
            UserResponse userDto = userClient.getUserById(c.getCreatedById());
            return ForumCommentResponseDto.builder()
                    .id(c.getId())
                    .content(c.getContent())
                    .createdById(c.getCreatedById())
                    .createdByName(userDto.getName())
                    .profilePictureUrl(userDto.getProfilePictureUrl())
                    .createdAt(c.getCreatedAt())
                    .build();
        }).toList();
    }

    @Transactional
    public ForumCommentResponseDto updateComment(Long commentId, Long userId, String newContent) {
        ForumComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getCreatedById().equals(userId)) {
            throw new RuntimeException("You are not allowed to update this comment");
        }

        comment.setContent(newContent);
        ForumComment updated = commentRepository.save(comment);

        UserResponse userDto = userClient.getUserById(updated.getCreatedById());

        return ForumCommentResponseDto.builder()
                .id(updated.getId())
                .content(updated.getContent())
                .createdById(updated.getCreatedById())
                .createdByName(userDto.getName())
                .profilePictureUrl(userDto.getProfilePictureUrl())
                .createdAt(updated.getCreatedAt())
                .build();
    }


    @Transactional
    public void deleteComment(Long commentId, Long userId) {
        ForumComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getCreatedById().equals(userId)) {
            throw new RuntimeException("You are not allowed to delete this comment");
        }

        commentRepository.delete(comment);
    }




}

