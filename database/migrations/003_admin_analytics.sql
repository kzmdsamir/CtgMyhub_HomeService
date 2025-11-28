-- Admin Dashboard Analytics Tables

-- Daily aggregated analytics
CREATE TABLE IF NOT EXISTS analytics_daily (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE UNIQUE NOT NULL,
    bookings_count INT DEFAULT 0,
    completed_bookings INT DEFAULT 0,
    active_providers INT DEFAULT 0,
    revenue DECIMAL(10, 2) DEFAULT 0,
    new_users INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (date)
);

-- Admin activity log
CREATE TABLE IF NOT EXISTS admin_activity_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    action VARCHAR(255) NOT NULL,
    target_type VARCHAR(50),
    target_id INT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_admin_id (admin_id),
    INDEX idx_created_at (created_at)
);

-- Insert initial analytics data for the past 7 days (sample data)
INSERT INTO
    analytics_daily (
        date,
        bookings_count,
        completed_bookings,
        active_providers,
        revenue,
        new_users
    )
VALUES (
        DATE_SUB(CURDATE(), INTERVAL 6 DAY),
        5,
        3,
        8,
        1500.00,
        2
    ),
    (
        DATE_SUB(CURDATE(), INTERVAL 5 DAY),
        7,
        5,
        9,
        2100.00,
        3
    ),
    (
        DATE_SUB(CURDATE(), INTERVAL 4 DAY),
        4,
        2,
        8,
        1200.00,
        1
    ),
    (
        DATE_SUB(CURDATE(), INTERVAL 3 DAY),
        9,
        6,
        10,
        2800.00,
        4
    ),
    (
        DATE_SUB(CURDATE(), INTERVAL 2 DAY),
        6,
        4,
        9,
        1800.00,
        2
    ),
    (
        DATE_SUB(CURDATE(), INTERVAL 1 DAY),
        8,
        5,
        11,
        2400.00,
        3
    ),
    (
        CURDATE(),
        3,
        1,
        10,
        900.00,
        1
    )
ON DUPLICATE KEY UPDATE
    bookings_count = VALUES(bookings_count),
    completed_bookings = VALUES(completed_bookings),
    active_providers = VALUES(active_providers),
    revenue = VALUES(revenue),
    new_users = VALUES(new_users);

-- Set admin role for the site owner
-- IMPORTANT: Replace 'YOUR_PHONE_NUMBER' with your actual phone number from the users table
-- Example: UPDATE users SET role = 'admin' WHERE phone = '01712345678';
-- UPDATE users SET role = 'admin' WHERE phone = 'YOUR_PHONE_NUMBER';

UPDATE users SET role = 'admin' WHERE phone = '01884382430';
SELECT id, name, phone, role FROM users WHERE phone = '01884382430';

SELECT * FROM users WHERE phone = '01884382430'