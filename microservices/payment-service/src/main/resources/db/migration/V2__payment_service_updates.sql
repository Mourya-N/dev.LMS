CREATE TABLE razorpay_configs (
    organization_id VARCHAR(100) PRIMARY KEY,
    key_id VARCHAR(100) NOT NULL,
    secret_key VARCHAR(100) NOT NULL,
    webhook_secret VARCHAR(100) NOT NULL
);

ALTER TABLE payments ADD COLUMN organization_id VARCHAR(100);
