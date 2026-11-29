package com.lms.forumservice.repository;

import com.lms.forumservice.model.ForumTag;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ForumTagRepository extends JpaRepository<ForumTag, Long> {

    Optional<ForumTag> findByTagName(String tagName);

}

