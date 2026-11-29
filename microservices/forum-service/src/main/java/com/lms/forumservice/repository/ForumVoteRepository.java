package com.lms.forumservice.repository;

import com.lms.forumservice.model.ForumVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ForumVoteRepository extends JpaRepository<ForumVote, Long> {
    Optional<ForumVote> findByReply_IdAndUserId(Long replyId, Long userId);

    int countByReply_IdAndUpvoteTrue(Long replyId);
    int countByReply_IdAndDownvoteTrue(Long replyId);

    @Modifying
    @Query("DELETE FROM ForumVote v WHERE v.reply.id = :replyId")
    void deleteByReplyId(@Param("replyId") Long replyId);

    @Modifying
    @Query("DELETE FROM ForumVote v WHERE v.thread.id = :threadId")
    void deleteByThreadId(@Param("threadId") Long threadId);

}

