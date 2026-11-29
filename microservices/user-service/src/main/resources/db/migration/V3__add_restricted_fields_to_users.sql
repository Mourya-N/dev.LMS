-- V3__add_restricted_fields_to_users.sql
ALTER TABLE users ADD COLUMN restricted BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN allowed_course_id VARCHAR(255) DEFAULT NULL;
