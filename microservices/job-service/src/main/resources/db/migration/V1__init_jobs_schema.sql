CREATE TABLE jobs (
    id VARCHAR(36) PRIMARY KEY,
    admin_id VARCHAR(36) NOT NULL,
    company VARCHAR(255),
    company_initial VARCHAR(10),
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    location_type VARCHAR(50),
    job_type VARCHAR(50),
    experience VARCHAR(50),
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    skills TEXT,
    deadline DATE,
    description TEXT,
    status VARCHAR(50),
    applicant_count INT DEFAULT 0,
    openings INT DEFAULT 1,
    urgent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE job_applicants (
    id VARCHAR(36) PRIMARY KEY,
    job_id VARCHAR(36) NOT NULL,
    student_id VARCHAR(36),
    name VARCHAR(255),
    initials VARCHAR(10),
    email VARCHAR(255),
    phone VARCHAR(50),
    linkedin VARCHAR(255),
    applied_date DATE,
    skills TEXT,
    status VARCHAR(50),
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_applicant_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE saved_jobs (
    id VARCHAR(36) PRIMARY KEY,
    student_id VARCHAR(36) NOT NULL,
    job_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_saved_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY uk_student_job (student_id, job_id)
);
