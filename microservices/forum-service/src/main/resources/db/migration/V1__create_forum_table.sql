CREATE TABLE forum_threads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    content TEXT,
    views BIGINT DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    created_by_id BIGINT
);


CREATE TABLE forum_tags (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tag_name VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(500)
);


CREATE TABLE forum_thread_tags (
    thread_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (thread_id, tag_id),
    CONSTRAINT fk_thread FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
    CONSTRAINT fk_tag FOREIGN KEY (tag_id) REFERENCES forum_tags(id) ON DELETE CASCADE
);

CREATE TABLE forum_replies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    created_by_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    is_isolation BOOLEAN DEFAULT FALSE,
    is_solution BOOLEAN DEFAULT FALSE,
    parent_reply_id BIGINT NULL,
    thread_id BIGINT NOT NULL,
    CONSTRAINT fk_reply_thread FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
    CONSTRAINT fk_parent_reply FOREIGN KEY (parent_reply_id) REFERENCES forum_replies(id) ON DELETE CASCADE
);

CREATE TABLE forum_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    created_by_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    reply_id BIGINT NOT NULL,
    CONSTRAINT fk_comment_reply FOREIGN KEY (reply_id) REFERENCES forum_replies(id) ON DELETE CASCADE
);

CREATE TABLE votes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    upvote BOOLEAN DEFAULT TRUE,
    downvote BOOLEAN DEFAULT FALSE,
    thread_id BIGINT NOT NULL,
    reply_id BIGINT,
    CONSTRAINT fk_vote_thread FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
    CONSTRAINT fk_vote_reply FOREIGN KEY (reply_id) REFERENCES forum_replies(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_reply UNIQUE (user_id, reply_id)
);