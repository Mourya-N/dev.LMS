 CREATE TABLE live_inputs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT,
    uid VARCHAR(255),
    label VARCHAR(255),
    web_rtc_ingest_url TEXT,
    web_rtc_playback_url TEXT,
    status VARCHAR(50),
    organization_id VARCHAR(255),
    scheduled_at TIMESTAMP,
    created_at TIMESTAMP
);
