-- Create table for tracking exam attempts
CREATE TABLE exam_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    exam_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at DATETIME,
    score DOUBLE DEFAULT 0,
    status ENUM('IN_PROGRESS', 'SUBMITTED', 'EVALUATED', 'EXPIRED') NOT NULL DEFAULT 'IN_PROGRESS',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_exam_attempt_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Create table for storing individual question attempts
CREATE TABLE question_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    exam_attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    answer_text TEXT,                           -- Subjective answer
    selected_option_id VARCHAR(50),                  -- For MCQ selection
    code_submission TEXT,                       -- Coding question input
    language VARCHAR(50),                       -- Programming language, if applicable
    output TEXT,                                -- Output from the compiler (optional)
    is_correct BOOLEAN,
    marks_awarded DOUBLE DEFAULT 0,
    evaluation_status  ENUM('PENDING', 'AI_EVALUATED', 'MANUAL_REVIEW') NOT NULL,
    ai_feedback TEXT, -- NEW: GPT-generated feedback
    evaluated_by_ai BOOLEAN DEFAULT FALSE, -- NEW
    instructor_marks DOUBLE DEFAULT NULL,
    instructor_feedback TEXT,
    reviewed_by_instructor BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_qattempt_exam FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE,
    CONSTRAINT fk_qattempt_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);


-- Optional: Create table to store summarized exam results
CREATE TABLE exam_results (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    exam_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    score DOUBLE NOT NULL,
    percentage DOUBLE,
    status ENUM('PASSED', 'FAILED') NOT NULL,
    submitted_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user_exam (exam_id, user_id),
    CONSTRAINT fk_result_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);