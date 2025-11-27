-- Service Marketplace Database Schema
-- MySQL with spatial functions

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS service_marketplace;
USE service_marketplace;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('consumer', 'provider', 'admin') DEFAULT 'consumer',
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Services table (catalog of available services)
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Providers table
CREATE TABLE IF NOT EXISTS providers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  description TEXT,
  rating DECIMAL(3,2) DEFAULT 0.00,
  jobs_done INT DEFAULT 0,
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  location POINT NULL,
  division VARCHAR(100),
  district VARCHAR(100),
  address TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_providers_user_id (user_id),
  INDEX idx_providers_lat_lng (lat, lng),
  INDEX idx_providers_division (division),
  INDEX idx_providers_district (district)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Provider services (what each provider offers)
CREATE TABLE IF NOT EXISTS provider_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  provider_id INT NOT NULL,
  service_id INT NOT NULL,
  price_per_hour DECIMAL(10,2) NOT NULL,
  description TEXT,
  min_hours INT DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE KEY unique_provider_service (provider_id, service_id),
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  INDEX idx_provider_services_service_id (service_id),
  INDEX idx_provider_services_provider_id (provider_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  provider_id INT NOT NULL,
  service_id INT NOT NULL,
  date DATE NOT NULL,
  hours INT NOT NULL,
  tasks TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('requested', 'accepted', 'in_progress', 'completed', 'cancelled', 'disputed') DEFAULT 'requested',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  INDEX idx_bookings_status (status),
  INDEX idx_bookings_date (date),
  INDEX idx_bookings_provider_id (provider_id),
  INDEX idx_bookings_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transactions table (escrow payments)
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('holding', 'released', 'refunded', 'failed') DEFAULT 'holding',
  external_tx_id VARCHAR(255),
  provider_payout_amount DECIMAL(10,2),
  platform_fee DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_transactions_status (status),
  INDEX idx_transactions_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,
  rating INT NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_reviews_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trigger to update provider rating after review
DELIMITER $$

DROP TRIGGER IF EXISTS update_provider_rating_on_review;

CREATE TRIGGER update_provider_rating_on_review
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE providers p
    SET 
        rating = (
            SELECT COALESCE(AVG(r.rating), 0)
            FROM reviews r
            JOIN bookings b ON r.booking_id = b.id
            WHERE b.provider_id = (
                SELECT provider_id FROM bookings WHERE id = NEW.booking_id
            )
        ),
        jobs_done = (
            SELECT COUNT(*)
            FROM bookings
            WHERE provider_id = (
                SELECT provider_id FROM bookings WHERE id = NEW.booking_id
            )
            AND status = 'completed'
        )
    WHERE id = (
        SELECT provider_id FROM bookings WHERE id = NEW.booking_id
    );
END$$

DELIMITER ;

-- Insert sample services
INSERT IGNORE INTO services (name, category) VALUES
('Plumbing', 'Home Repair'),
('Electrical Work', 'Home Repair'),
('Cleaning', 'Home Maintenance'),
('Carpentry', 'Home Repair'),
('Painting', 'Home Improvement'),
('AC Repair', 'Appliance Repair'),
('Appliance Installation', 'Home Improvement'),
('Roofing', 'Home Repair'),
('Flooring', 'Home Improvement'),
('Landscaping', 'Outdoor');
