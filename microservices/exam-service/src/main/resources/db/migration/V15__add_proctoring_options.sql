-- V15: Add proctoring configuration fields to exams table
ALTER TABLE exams
    ADD COLUMN tab_switch_limit     INT     DEFAULT 3,
    ADD COLUMN show_reports_to_student BOOLEAN DEFAULT FALSE;

-- Add violation tracking columns to exam_attempts
ALTER TABLE exam_attempts
    ADD COLUMN tab_switch_count     INT     DEFAULT 0,
    ADD COLUMN face_violation_count INT     DEFAULT 0,
    ADD COLUMN voice_violation_count INT    DEFAULT 0,
    ADD COLUMN `terminated`           BOOLEAN DEFAULT FALSE,
    ADD COLUMN termination_reason   VARCHAR(500);

-- Create exam proctoring logs table for photos + violation events
CREATE TABLE IF NOT EXISTS exam_proctoring_logs (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_attempt_id  BIGINT        NOT NULL,
    violation_type   VARCHAR(100)  NOT NULL,
    image_url        VARCHAR(1000),
    created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_proctor_log_attempt FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE
);
