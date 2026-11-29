-- V1: Initial Schema for Notifications
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_type VARCHAR(255),
    user_id BIGINT,
    user_type VARCHAR(50),
    notification_type VARCHAR(50),
    channel_type VARCHAR(50),
    title VARCHAR(255),
    message VARCHAR(2000),
    email VARCHAR(255),
    status VARCHAR(50),
    retry_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL,
    org_name VARCHAR(255),
    login_url VARCHAR(500),
    name VARCHAR(255),
    institute_code VARCHAR(100)
);

CREATE TABLE failed_notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    user_type VARCHAR(50),
    event_type VARCHAR(255),
    notification_type VARCHAR(50),
    channel_type VARCHAR(50),
    title VARCHAR(255),
    message VARCHAR(2000),
    email VARCHAR(255),
    phone VARCHAR(20),
    name VARCHAR(255),
    org_name VARCHAR(255),
    password VARCHAR(255),
    login_url VARCHAR(500),
    institute_code VARCHAR(100),
    failure_reason VARCHAR(1000),
    retry_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_attempt_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
