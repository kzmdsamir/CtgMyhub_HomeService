-- Create Admin User
-- Phone: 01884382430
-- Password: admin

-- First, delete existing user if exists
DELETE FROM users WHERE phone = '01884382430';

-- Create the admin user with correct hashed password
INSERT INTO
    users (
        name,
        phone,
        password_hash,
        role,
        created_at,
        updated_at
    )
VALUES (
        'admin',
        '01884382430',
        '$2a$10$Ic4hVrcLu90Fk5s404F1BO00ZUyrmclnt.1pkPGGYhbs9NxYW/B2ZG',
        'admin',
        NOW(),
        NOW()
    );

-- Verify the admin user was created
SELECT id, name, phone, role FROM users WHERE phone = '01884382430';