-- V7__add_is_active_to_students.sql
ALTER TABLE students
    ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;