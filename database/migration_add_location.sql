-- Migration: Add division and district columns to providers table
-- Run this if you already have the database set up

USE service_marketplace;

ALTER TABLE providers 
ADD COLUMN IF NOT EXISTS division VARCHAR(100),
ADD COLUMN IF NOT EXISTS district VARCHAR(100);

CREATE INDEX IF NOT EXISTS idx_providers_division ON providers(division);
CREATE INDEX IF NOT EXISTS idx_providers_district ON providers(district);

