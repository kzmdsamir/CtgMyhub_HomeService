-- SQL Script to Update Provider Coordinates and Addresses
-- This script updates the 3 existing providers with proper coordinates based on their current addresses

-- Provider 1 (user_id = 1): "Rahim Electric Service" - address: "new market sodorghat"
-- Set to জামালখান (near market area)
UPDATE providers
SET
    lat = 22.3450,
    lng = 91.8250,
    address = 'জামালখান, new market sodorghat',
    division = 'Chittagong',
    district = 'Chittagong'
WHERE
    user_id = 1;

-- Provider 4 (user_id = 4): "Iam a Electrician and house" - address: "বিট আবাদে, আগ্রাবাদ, আমার"
-- Set to আগ্রাবাদ coordinates
UPDATE providers
SET
    lat = 22.3280,
    lng = 91.8100,
    address = 'আগ্রাবাদ, বিট আবাদে',
    division = 'Chittagong',
    district = 'Chittagong'
WHERE
    user_id = 4;

-- Provider 5 (user_id = 5): "iam a plumber" - address: "জামালখান, jamalkhan"
-- Set to জামালখান coordinates
UPDATE providers
SET
    lat = 22.3450,
    lng = 91.8250,
    address = 'জামালখান, jamalkhan',
    division = 'Chittagong',
    district = 'Chittagong'
WHERE
    user_id = 5;

-- Verify the updates
SELECT p.id, p.user_id, u.name, p.address, p.lat, p.lng, p.division, p.district
FROM providers p
    JOIN users u ON p.user_id = u.id
ORDER BY p.id;