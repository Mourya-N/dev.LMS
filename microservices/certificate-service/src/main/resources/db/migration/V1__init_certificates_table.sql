CREATE TABLE IF NOT EXISTS certificates (
    id CHAR(36) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    url TEXT NOT NULL,
    issue_date DATE,
    approved_by_admin BOOLEAN DEFAULT FALSE
);
ALTER TABLE certificates MODIFY course_id VARCHAR(40);