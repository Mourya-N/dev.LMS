package com.lms.forumservice.repository;

import com.lms.forumservice.model.ForumComment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface ForumCommentRepository extends JpaRepository<ForumComment,Long>{

    List<ForumComment> findByReply_Id(Long replyId);

    @Modifying
    @Query("DELETE FROM ForumComment c WHERE c.reply.id = :replyId")
    void deleteByReplyId(@Param("replyId") Long replyId);

    @Modifying
    @Query("DELETE FROM ForumComment c WHERE c.reply.id IN :replyIds")
    void deleteByReplyIds(@Param("replyIds") List<Long> replyIds);

}
