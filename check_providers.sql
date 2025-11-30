-- Check providers in database
SELECT p.id, u.name, u.phone, p.is_verified, p.created_at
FROM providers p
    JOIN users u ON p.user_id = u.id
ORDER BY p.created_at DESC;

-- Check total count
SELECT COUNT(*) as total_providers FROM providers;

-- Check users with provider role
SELECT id, name, phone, role FROM users WHERE role = 'provider';