package com.lms.forumservice.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(
        name = "votes",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "reply_id"})
)
public class ForumVote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    private boolean upvote = true;
    private boolean downvote = false;

    @ManyToOne
    @JoinColumn(name = "thread_id")
    private ForumThread thread;

    @ManyToOne
    @JoinColumn(name = "reply_id")
    private ForumReply reply;
}
