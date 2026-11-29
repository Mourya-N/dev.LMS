CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id VARCHAR(255) NOT NULL,
    student_id BIGINT NOT NULL,
    student_name VARCHAR(255),
    rating INT NOT NULL,
    comment TEXT,
    admin_reply TEXT,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    replied_at DATETIME
);
