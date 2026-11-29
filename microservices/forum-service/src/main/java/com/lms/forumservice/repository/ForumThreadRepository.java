package com.lms.forumservice.repository;

import com.lms.forumservice.model.ForumThread;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
@Repository
public interface ForumThreadRepository extends JpaRepository<ForumThread, Long> {

}

