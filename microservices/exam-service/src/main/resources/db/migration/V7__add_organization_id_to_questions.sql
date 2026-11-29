-- Add organization_id column to questions table
ALTER TABLE questions ADD COLUMN organization_id VARCHAR(36);

-- Populate organization_id with existing created_by data for backward compatibility
UPDATE questions SET organization_id = created_by;
