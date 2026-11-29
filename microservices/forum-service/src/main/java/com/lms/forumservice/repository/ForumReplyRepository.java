package com.lms.forumservice.repository;

import com.lms.forumservice.model.ForumReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ForumReplyRepository extends JpaRepository<ForumReply, Long> {

    List<ForumReply> findByThreadId(Long threadId);

    @Query("SELECT r.id FROM ForumReply r WHERE r.parentReply.id = :parentReplyId")
    List<Long> findIdsByParentReplyId(@Param("parentReplyId") Long parentReplyId);

    @Modifying
    @Query("DELETE FROM ForumReply r WHERE r.thread.id = :threadId")
    void deleteByThreadId(@Param("threadId") Long threadId);

    @Query("SELECT r.id FROM ForumReply r WHERE r.thread.id = :threadId")
    List<Long> findIdsByThreadId(@Param("threadId") Long threadId);

}
