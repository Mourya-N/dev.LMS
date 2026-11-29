CREATE TABLE community_posts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content TEXT,
    created_by_id BIGINT NOT NULL,
    created_by_name VARCHAR(255),
    created_by_initials VARCHAR(10),
    avatar_color VARCHAR(50),
    department VARCHAR(255),
    semester VARCHAR(100),
    organization_id BIGINT NOT NULL,
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    file_url VARCHAR(500),
    file_type VARCHAR(100),
    file_name VARCHAR(255),
    link_url VARCHAR(500),
    link_title VARCHAR(255),
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE post_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    CONSTRAINT fk_post_likes_post FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    UNIQUE KEY uq_post_like (post_id, user_id)
);

CREATE TABLE community_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    created_by_id BIGINT NOT NULL,
    created_by_name VARCHAR(255),
    created_by_initials VARCHAR(10),
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE
);

CREATE TABLE community_announcements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    organization_id BIGINT NOT NULL,
    posted_by VARCHAR(255) DEFAULT 'Admin',
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL
);

CREATE TABLE community_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    description TEXT,
    organization_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE community_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    shared_by VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) DEFAULT 'PDF',
    file_url VARCHAR(500),
    organization_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE community_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    reason VARCHAR(500) NOT NULL,
    reported_by_id BIGINT NOT NULL,
    reported_by_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'PENDING',
    organization_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_reports_post FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE
);
