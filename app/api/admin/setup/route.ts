import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

// This endpoint creates the admin user
// Only run this once to set up your admin account
export async function POST(req: Request) {
    try {
        const { phone, password, name } = await req.json();

        if (!phone || !password) {
            return NextResponse.json(
                { error: 'Phone and password are required' },
                { status: 400 }
            );
        }

        // Hash the password properly
        const passwordHash = await hashPassword(password);

        // Delete existing user if exists
        await sql.query('DELETE FROM users WHERE phone = ?', [phone]);

        // Create the admin user
        await sql.query(
            `INSERT INTO users (name, phone, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, 'admin', NOW(), NOW())`,
            [name || 'Admin User', phone, passwordHash]
        );

        // Verify creation
        const result = await sql.query(
            'SELECT id, name, phone, role FROM users WHERE phone = ?',
            [phone]
        );

        return NextResponse.json({
            success: true,
            message: 'Admin user created successfully',
            user: result.rows[0],
        });
    } catch (error) {
        console.error('Admin setup error:', error);
        return NextResponse.json(
            { error: 'Failed to create admin user' },
            { status: 500 }
        );
    }
}
