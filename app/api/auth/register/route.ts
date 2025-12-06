import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';
import { registerSchema } from '@/lib/validation';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = registerSchema.parse(body);

    // Normalize phone number to international format (+880...)
    let normalizedPhone = validatedData.phone;
    if (normalizedPhone.startsWith('0')) {
      // Remove leading 0 and add +880
      normalizedPhone = '+880' + normalizedPhone.substring(1);
    } else if (normalizedPhone.startsWith('880')) {
      // Add + prefix
      normalizedPhone = '+' + normalizedPhone;
    } else if (!normalizedPhone.startsWith('+')) {
      // No prefix at all, add +880
      normalizedPhone = '+880' + normalizedPhone;
    }

    // Check if phone already exists (check normalized format)
    const existingUser = await sql.query(
      'SELECT id FROM users WHERE phone = ?',
      [normalizedPhone]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Phone number already registered' },
        { status: 400 }
      );
    }

    // Create user with normalized phone
    const user = await createUser(
      validatedData.name,
      normalizedPhone,
      validatedData.password,
      validatedData.role || 'consumer'
    );

    // If provider, create provider profile
    if (validatedData.role === 'provider') {
      await sql.query(
        'INSERT INTO providers (user_id) VALUES (?)',
        [user.id]
      );
    }

    return NextResponse.json({
      success: true,
      autoLogin: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);

    // Return more detailed error in development
    const errorMessage = process.env.NODE_ENV === 'development'
      ? error.message || 'Internal server error'
      : 'Internal server error';

    return NextResponse.json(
      { error: errorMessage, details: error.stack },
      { status: 500 }
    );
  }
}

