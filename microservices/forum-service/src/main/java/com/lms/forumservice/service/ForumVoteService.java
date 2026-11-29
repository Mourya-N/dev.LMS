package com.lms.forumservice.service;

import com.lms.forumservice.dto.request.VoteRequestDto;
import com.lms.forumservice.dto.response.VoteResponseDto;
import com.lms.forumservice.model.ForumReply;
import com.lms.forumservice.model.ForumVote;
import com.lms.forumservice.repository.ForumReplyRepository;
import com.lms.forumservice.repository.ForumVoteRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ForumVoteService {

    private final ForumVoteRepository voteRepository;
    private final ForumReplyRepository replyRepository;

    @Transactional
    public VoteResponseDto voteReply(Long replyId, VoteRequestDto dto) {
        ForumReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new RuntimeException("Reply not found"));

        Optional<ForumVote> existingVote = voteRepository.findByReply_IdAndUserId(replyId, dto.getUserId());

        if (existingVote.isPresent()) {
            ForumVote vote = existingVote.get();
            vote.setUpvote(dto.isUpvote());
            vote.setDownvote(!dto.isUpvote());
            voteRepository.save(vote);
        } else {
            ForumVote vote = new ForumVote();
            vote.setUserId(dto.getUserId());
            vote.setReply(reply);
            vote.setThread(reply.getThread());
            vote.setUpvote(dto.isUpvote());
            vote.setDownvote(!dto.isUpvote());
            voteRepository.save(vote);
        }

        long upvotes = voteRepository.countByReply_IdAndUpvoteTrue(replyId);
        long downvotes = voteRepository.countByReply_IdAndDownvoteTrue(replyId);

        return VoteResponseDto.builder()
                .replyId(replyId)
                .upvotes(upvotes)
                .downvotes(downvotes)
                .build();
    }
}

