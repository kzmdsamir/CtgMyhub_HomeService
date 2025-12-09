-- Create messages table for real-time chat
DROP TABLE IF EXISTS messages;

CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(36) PRIMARY KEY, -- UUID
    booking_id INT NOT NULL,
    sender_id INT NOT NULL, -- User ID (can be provider's user_id or customer's user_id)
    content TEXT,
    attachments JSON, -- Array of {url, mime, size, name}
    status ENUM('sent', 'delivered', 'read') DEFAULT 'sent',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_messages_booking_created (booking_id, created_at DESC),
    INDEX idx_messages_sender (sender_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;