-- Migration: Enhance Booking System
-- Adds customer contact fields and creates customer tracking tables

USE service_marketplace;

-- 1. Add new columns to bookings table
ALTER TABLE bookings
ADD COLUMN customer_mobile VARCHAR(20) NULL AFTER tasks,
ADD COLUMN service_area VARCHAR(200) NULL AFTER customer_mobile,
ADD COLUMN customer_address TEXT NULL AFTER service_area,
ADD INDEX idx_bookings_mobile (customer_mobile),
ADD INDEX idx_bookings_area (service_area);

-- 2. Create completed_customer table for tracking successful bookings
CREATE TABLE IF NOT EXISTS completed_customer (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL UNIQUE,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    service_id INT NOT NULL,
    service_name VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_mobile VARCHAR(20) NOT NULL,
    customer_address TEXT NOT NULL,
    service_area VARCHAR(200) NOT NULL,
    service_date DATE NOT NULL,
    hours INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    provider_rating INT NULL,
    notes TEXT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES providers (id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services (id) ON DELETE CASCADE,
    INDEX idx_completed_user (user_id),
    INDEX idx_completed_provider (provider_id),
    INDEX idx_completed_service (service_id),
    INDEX idx_completed_date (completed_at),
    INDEX idx_completed_area (service_area)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 3. Create unsuccessful_customer table for tracking cancelled/failed bookings
CREATE TABLE IF NOT EXISTS unsuccessful_customer (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL UNIQUE,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    service_id INT NOT NULL,
    service_name VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_mobile VARCHAR(20) NOT NULL,
    customer_address TEXT NOT NULL,
    service_area VARCHAR(200) NOT NULL,
    service_date DATE NOT NULL,
    hours INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    cancellation_reason ENUM(
        'customer_cancelled',
        'provider_cancelled',
        'no_show',
        'disputed',
        'other'
    ) NOT NULL,
    cancelled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES providers (id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services (id) ON DELETE CASCADE,
    INDEX idx_unsuccessful_user (user_id),
    INDEX idx_unsuccessful_provider (provider_id),
    INDEX idx_unsuccessful_service (service_id),
    INDEX idx_unsuccessful_reason (cancellation_reason),
    INDEX idx_unsuccessful_date (cancelled_at),
    INDEX idx_unsuccessful_area (service_area)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 4. Verify the changes
DESCRIBE bookings;

SELECT COUNT(*) as completed_table_exists
FROM information_schema.tables
WHERE
    table_schema = 'service_marketplace'
    AND table_name = 'completed_customer';

SELECT COUNT(*) as unsuccessful_table_exists
FROM information_schema.tables
WHERE
    table_schema = 'service_marketplace'
    AND table_name = 'unsuccessful_customer';