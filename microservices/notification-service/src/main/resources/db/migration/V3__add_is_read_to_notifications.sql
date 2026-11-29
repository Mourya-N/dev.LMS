-- V3: Add is_read column to notifications table
ALTER TABLE notifications ADD COLUMN is_read BOOLEAN DEFAULT FALSE;
