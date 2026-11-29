package com.lms.forumservice.service;

import com.lms.forumservice.model.ForumTag;
import com.lms.forumservice.repository.ForumTagRepository;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ForumTagService {

    @Autowired
    private ForumTagRepository tagRepository;

    public List<ForumTag> getAllTags() {
        return tagRepository.findAll();
    }

    public Optional<ForumTag> getTagByName(String name) {
        return tagRepository.findByTagName(name);
    }

}
