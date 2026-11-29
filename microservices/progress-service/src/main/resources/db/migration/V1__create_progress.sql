CREATE TABLE progress (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    course_id VARCHAR(40) NOT NULL,
    content_id VARCHAR(40) NOT NULL,
    completed_modules INT,
    total_modules INT,
    percentage_completed INT,
    is_completed BOOLEAN  DEFAULT FALSE,
    certificate_generated BOOLEAN  DEFAULT FALSE
);

CREATE TABLE progress_modules (
    progress_id BIGINT NOT NULL,
    completed_module_ids VARCHAR(40),
    FOREIGN KEY (progress_id) REFERENCES progress(id)
);
