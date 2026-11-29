-- Add allow_reattempt column to exams table
ALTER TABLE exams ADD COLUMN allow_reattempt BOOLEAN DEFAULT FALSE;
