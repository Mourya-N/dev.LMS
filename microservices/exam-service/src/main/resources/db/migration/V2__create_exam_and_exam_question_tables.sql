-- Create exams table
CREATE TABLE IF NOT EXISTS exams (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    type ENUM('MCQ','CODING','LONG_ANSWER','MIXED') NOT NULL,
    exam_mode ENUM('SCHEDULED','ON_DEMAND') NOT NULL,
    visibility ENUM('PUBLIC','ASSIGNED') NOT NULL,
    total_marks INT,
    passing_percentage DOUBLE,
    allow_tab_switching BOOLEAN DEFAULT FALSE,
    proctoring_enabled BOOLEAN DEFAULT FALSE,
    start_time DATETIME,
    end_time DATETIME,
    duration_minutes INT,
    max_attempts INT,
    created_by VARCHAR(36) NOT NULL,
     is_paid BOOLEAN,
     course_id VARCHAR(36),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


-- Create exam_questions join table IF NOT EXISTS
CREATE TABLE  exam_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    marks INT,
    question_type ENUM('MCQ','CODING','SUBJECTIVE','LONG_ANSWER') NOT NULL,
    question_order INT,
    evaluation_mode ENUM('AUTO', 'MANUAL', 'AI_ASSISTED') DEFAULT 'AUTO',
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);


-- Indexes for performance
CREATE INDEX idx_exam_type ON exams (type);
CREATE INDEX idx_exam_visibility ON exams (visibility);
CREATE INDEX idx_exam_question_exam_id ON exam_questions (exam_id);
CREATE INDEX idx_exam_question_question_id ON exam_questions (question_id);
