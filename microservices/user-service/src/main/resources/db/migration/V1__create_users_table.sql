CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    mobile VARCHAR(20) NOT NULL UNIQUE,
    active BOOLEAN DEFAULT TRUE,
    profile_type ENUM('FRESHER','EXPERIENCED'),
    bio TEXT,
    college_name VARCHAR(255),
    linkedin_url VARCHAR(255),
    github_url VARCHAR(255),
    resume_url VARCHAR(500),
    profile_picture_url VARCHAR(500),

    -- Fresher-specific fields
    year_of_study INTEGER,
    year_of_passing INTEGER,

    -- Experienced-specific fields
    total_experience_in_years INTEGER,
    current_company VARCHAR(255),
    current_job_title VARCHAR(255),
    previous_company VARCHAR(255),
    previous_job_title VARCHAR(255),
    created_by_admin_id VARCHAR(40),
    organization_id VARCHAR(40)
);


CREATE TABLE user_skills (
    user_id BIGINT NOT NULL,
    skills TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_interests (
    user_id BIGINT NOT NULL,
    interests TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
