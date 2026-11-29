ALTER TABLE community_posts MODIFY created_by_id VARCHAR(255) NOT NULL;
ALTER TABLE community_comments MODIFY created_by_id VARCHAR(255) NOT NULL;
ALTER TABLE post_likes MODIFY user_id VARCHAR(255) NOT NULL;
ALTER TABLE community_reports MODIFY reported_by_id VARCHAR(255) NOT NULL;
