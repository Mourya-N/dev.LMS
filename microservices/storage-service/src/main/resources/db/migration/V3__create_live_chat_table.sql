CREATE TABLE live_chat_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT,
    sender_id VARCHAR(55),
    sender_name VARCHAR(55),
    content VARCHAR(255) NOT NULL,
    type VARCHAR(20),
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
