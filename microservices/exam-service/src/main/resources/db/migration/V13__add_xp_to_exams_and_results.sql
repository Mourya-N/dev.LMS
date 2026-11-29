-- V13__add_xp_to_exams_and_results.sql
ALTER TABLE exams ADD COLUMN xp INT DEFAULT 100;
ALTER TABLE exam_results ADD COLUMN xp_earned INT DEFAULT 0;
