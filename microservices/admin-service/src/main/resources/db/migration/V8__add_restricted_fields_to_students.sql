-- V8__add_restricted_fields_to_students.sql
ALTER TABLE students ADD COLUMN restricted BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE students ADD COLUMN allowed_course_id VARCHAR(255) DEFAULT NULL;
