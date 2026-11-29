package com.lms.forumservice.service;

import com.lms.forumservice.client.UserClient;
import com.lms.forumservice.dto.request.ForumReplyRequestDto;
import com.lms.forumservice.dto.request.UserResponse;
import com.lms.forumservice.dto.response.ForumReplyResponseDto;
import com.lms.forumservice.model.ForumReply;
import com.lms.forumservice.model.ForumThread;
import com.lms.forumservice.model.ForumVote;
import com.lms.forumservice.repository.ForumCommentRepository;
import com.lms.forumservice.repository.ForumReplyRepository;
import com.lms.forumservice.repository.ForumThreadRepository;
import com.lms.forumservice.repository.ForumVoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ForumReplyService {

    private final ForumReplyRepository replyRepository;
    private final ForumThreadRepository threadRepository;
    private final ForumVoteRepository voteRepository;
    private final ForumCommentRepository commentRepository;
    private final UserClient userClient;


    public ForumReplyResponseDto addReply(Long threadId, ForumReplyRequestDto dto) {
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new RuntimeException("Thread not found"));

        ForumReply reply = new ForumReply();
        reply.setThread(thread);
        reply.setContent(dto.getContent());
        reply.setCreatedById(dto.getCreatedById());

        ForumReply saved = replyRepository.save(reply);

        UserResponse user = userClient.getUserById(dto.getCreatedById());

        return buildReplyResponse(saved, user);
    }

    public ForumReplyResponseDto voteReply(Long replyId, Long userId, boolean upvote) {
        ForumReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found"));

        Optional<ForumVote> existingVote = voteRepository.findByReply_IdAndUserId(replyId, userId);

        if (existingVote.isPresent()) {
            throw new RuntimeException("User already voted on this reply");
        }

        ForumVote vote = new ForumVote();
        vote.setUserId(userId);
        vote.setReply(reply);
        vote.setUpvote(upvote);
        vote.setDownvote(!upvote);


        voteRepository.save(vote);

        UserResponse user = userClient.getUserById(reply.getCreatedById());

        return buildReplyResponse(reply, user);
    }

    public List<ForumReplyResponseDto> getRepliesByThreadId(Long threadId) {
        List<ForumReply> replies = replyRepository.findByThreadId(threadId);

        return replies.stream().map(reply -> {
            UserResponse user = userClient.getUserById(reply.getCreatedById());
            int upvotes = voteRepository.countByReply_IdAndUpvoteTrue(reply.getId());
            int downvotes = voteRepository.countByReply_IdAndDownvoteTrue(reply.getId());

            return new ForumReplyResponseDto(
                    reply.getId(),
                    reply.getContent(),
                    reply.getCreatedById(),
                    user.getName(),
                    user.getProfilePictureUrl(),
                    upvotes,
                    downvotes,
                    reply.getCreatedAt()
            );
        }).toList();
    }


    private ForumReplyResponseDto buildReplyResponse(ForumReply reply, UserResponse user) {
        int upvotes = voteRepository.countByReply_IdAndUpvoteTrue(reply.getId());
        int downvotes = voteRepository.countByReply_IdAndDownvoteTrue(reply.getId());


        return new ForumReplyResponseDto(
                reply.getId(),
                reply.getContent(),
                reply.getCreatedById(),
                user.getName(),
                user.getProfilePictureUrl(),
                upvotes,
                downvotes,
                reply.getCreatedAt()
        );
    }
    @Transactional
    public ForumReplyResponseDto updateReply(Long replyId, Long userId, String newContent) {
        ForumReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found"));

        if (!reply.getCreatedById().equals(userId)) {
            throw new RuntimeException("You are not allowed to update this reply");
        }

        reply.setContent(newContent);
        ForumReply updated = replyRepository.save(reply);

        UserResponse user = userClient.getUserById(updated.getCreatedById());
        return buildReplyResponse(updated, user);
    }


    @Transactional
    public void deleteReply(Long replyId, Long userId) {
        ForumReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found"));

        if (!reply.getCreatedById().equals(userId)) {
            throw new RuntimeException("You are not allowed to delete this reply");
        }
        commentRepository.deleteByReplyId(replyId);
        voteRepository.deleteByReplyId(replyId);
        List<Long> childReplyIds = replyRepository.findIdsByParentReplyId(replyId);
        if (!childReplyIds.isEmpty()) {
            for (Long childId : childReplyIds) {
                deleteReply(childId, userId); // recursive delete
            }
        }

        replyRepository.deleteById(replyId);
    }

}


