-- V2__add_detailed_profile_fields.sql
ALTER TABLE users ADD COLUMN gender VARCHAR(20) DEFAULT NULL;
ALTER TABLE users ADD COLUMN date_of_birth VARCHAR(50) DEFAULT NULL;
ALTER TABLE users ADD COLUMN preferred_job_type VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN preferred_location VARCHAR(100) DEFAULT NULL;
ALTER TABLE users ADD COLUMN availability_to_work VARCHAR(100) DEFAULT NULL;

CREATE TABLE user_education (
    user_id BIGINT NOT NULL,
    degree VARCHAR(255) DEFAULT NULL,
    institution VARCHAR(255) DEFAULT NULL,
    start_date VARCHAR(50) DEFAULT NULL,
    end_date VARCHAR(50) DEFAULT NULL,
    gpa VARCHAR(50) DEFAULT NULL,
    details TEXT DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_internships (
    user_id BIGINT NOT NULL,
    company VARCHAR(255) DEFAULT NULL,
    role VARCHAR(255) DEFAULT NULL,
    start_date VARCHAR(50) DEFAULT NULL,
    end_date VARCHAR(50) DEFAULT NULL,
    description TEXT DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_projects (
    user_id BIGINT NOT NULL,
    title VARCHAR(255) DEFAULT NULL,
    tech_stack VARCHAR(255) DEFAULT NULL,
    description TEXT DEFAULT NULL,
    link VARCHAR(500) DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_languages (
    user_id BIGINT NOT NULL,
    name VARCHAR(100) DEFAULT NULL,
    proficiency VARCHAR(100) DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_certifications (
    user_id BIGINT NOT NULL,
    name VARCHAR(255) DEFAULT NULL,
    issuer VARCHAR(255) DEFAULT NULL,
    date VARCHAR(50) DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_competitive_exams (
    user_id BIGINT NOT NULL,
    name VARCHAR(255) DEFAULT NULL,
    exam_rank VARCHAR(100) DEFAULT NULL,
    score VARCHAR(100) DEFAULT NULL,
    year VARCHAR(50) DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
