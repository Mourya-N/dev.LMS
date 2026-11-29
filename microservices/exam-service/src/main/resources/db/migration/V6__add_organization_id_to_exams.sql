-- Add organization_id column to exams table
ALTER TABLE exams ADD COLUMN organization_id VARCHAR(36);

-- Populate organization_id with existing created_by data for backward compatibility
UPDATE exams SET organization_id = created_by;
