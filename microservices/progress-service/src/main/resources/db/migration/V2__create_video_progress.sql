CREATE TABLE video_progress (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    course_id VARCHAR(40) NOT NULL,
    content_id VARCHAR(40) NOT NULL,
    max_time_watched DOUBLE NOT NULL DEFAULT 0.0,
    duration DOUBLE NOT NULL DEFAULT 0.0,
    watched_percentage DOUBLE NOT NULL DEFAULT 0.0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_content (user_id, content_id)
);
