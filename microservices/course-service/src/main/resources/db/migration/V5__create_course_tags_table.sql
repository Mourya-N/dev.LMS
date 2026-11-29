CREATE TABLE course_tags (
    course_id VARCHAR(36) NOT NULL,
    tag VARCHAR(100),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
