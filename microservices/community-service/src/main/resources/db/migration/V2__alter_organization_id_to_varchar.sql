ALTER TABLE community_posts MODIFY organization_id VARCHAR(255) NOT NULL;
ALTER TABLE community_announcements MODIFY organization_id VARCHAR(255) NOT NULL;
ALTER TABLE community_events MODIFY organization_id VARCHAR(255) NOT NULL;
ALTER TABLE community_documents MODIFY organization_id VARCHAR(255) NOT NULL;
ALTER TABLE community_reports MODIFY organization_id VARCHAR(255) NOT NULL;
