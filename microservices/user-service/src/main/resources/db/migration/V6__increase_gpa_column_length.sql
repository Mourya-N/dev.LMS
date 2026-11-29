-- V5__increase_gpa_column_length.sql
ALTER TABLE user_education MODIFY COLUMN gpa VARCHAR(255) DEFAULT NULL;
