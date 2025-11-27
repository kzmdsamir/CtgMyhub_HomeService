-- Migration: Add profile_picture column to providers table
-- This enables providers to upload and display profile pictures

USE service_marketplace;

-- Add profile_picture column to providers table
ALTER TABLE providers
ADD COLUMN profile_picture VARCHAR(500) NULL AFTER address,
ADD INDEX idx_providers_profile_picture (profile_picture);

-- Verify the change
DESCRIBE providers;

-- Check existing providers (should show NULL for profile_picture)
SELECT
    id,
    user_id,
    address,
    profile_picture
FROM providers
LIMIT 5;