 CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100),
    user_id BIGINT NOT NULL,
    course_id VARCHAR(36),
    exam_id BIGINT,
    amount DOUBLE NOT NULL,
    status VARCHAR(20) NOT NULL, -- CAPTURED, PAID, FAILED
    payment_method VARCHAR(20),  -- CARD, UPI, NET BANKING (optional for Razorpay webhook)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );




