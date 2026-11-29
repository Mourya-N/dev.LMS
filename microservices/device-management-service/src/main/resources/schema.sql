-- Schema initialization script for Device Management Service
CREATE DATABASE IF NOT EXISTS device_management_service;
USE device_management_service;

CREATE TABLE IF NOT EXISTS device_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    device_username VARCHAR(255),
    device_id VARCHAR(255) NOT NULL,
    device_type VARCHAR(255),
    device_company VARCHAR(255),
    location VARCHAR(255),
    login_time DATETIME NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    INDEX idx_user_active (user_id, active),
    INDEX idx_user_device_active (user_id, device_id, active)
);
