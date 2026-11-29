CREATE TABLE sections (
    id VARCHAR(100) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    course_id VARCHAR(100) NOT NULL,
    organization_id VARCHAR(100) NOT NULL,
    sequence_number INT DEFAULT 0,
    is_free BOOLEAN DEFAULT TRUE,
    prerequisite_section_ids TEXT, -- Comma-separated UUIDs or a join table later
    duration INT DEFAULT 0, -- Total seconds, updated based on lectures
    is_published BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
