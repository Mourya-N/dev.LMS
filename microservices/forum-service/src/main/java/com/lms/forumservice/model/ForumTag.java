package com.lms.forumservice.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.HashSet;
import java.util.Set;

@Data
@Entity
@Table(name = "forum_tags")
public class ForumTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String tagName;

    private String description;

    @ManyToMany(mappedBy = "tags")
    private Set<ForumThread> threads = new HashSet<>();

}

