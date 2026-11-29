CREATE TABLE courses (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    description TEXT,
    language VARCHAR(50),
    category VARCHAR(100),
    tags VARCHAR(255),
     price DOUBLE NOT NULL,
    thumbnail_url TEXT,
    certificate_sample_url TEXT,

    is_free BOOLEAN DEFAULT TRUE,
    visibility ENUM('PUBLIC', 'PRIVATE', 'ORGANIZATION_ONLY') DEFAULT 'PRIVATE',

    is_published BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,

    organization_id VARCHAR(36),
    created_by_admin_id VARCHAR(36),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
