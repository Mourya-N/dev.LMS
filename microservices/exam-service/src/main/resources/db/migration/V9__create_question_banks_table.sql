CREATE TABLE IF NOT EXISTS question_banks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    organization_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

ALTER TABLE questions ADD COLUMN question_bank_id BIGINT;
ALTER TABLE questions ADD CONSTRAINT fk_questions_question_bank FOREIGN KEY (question_bank_id) REFERENCES question_banks(id) ON DELETE SET NULL;
