CREATE TABLE contents (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content_type ENUM('RECORDED', 'LIVE') NOT NULL,
    video_url TEXT,
    thumbnail_url TEXT,
    duration INT,
    sequence_number INT,
    start_time DATETIME,
    end_time DATETIME,
    organization_id VARCHAR(36),        -- NO FOREIGN KEY
    course_id VARCHAR(255),
    section_id VARCHAR(36),
    is_global BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,


    CONSTRAINT fk_contents_section      -- ✅ Foreign Key Constraint
            FOREIGN KEY (section_id)
            REFERENCES sections(id)
            ON DELETE SET NULL
);
