import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';
import { registerSchema } from '@/lib/validation';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = registerSchema.parse(body);
    
    // Check if phone already exists
    const existingUser = await sql.query(
      'SELECT id FROM users WHERE phone = ?',
      [validatedData.phone]
    );
    
    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Phone number already registered' },
        { status: 400 }
      );
    }
    
    // Create user
    const user = await createUser(
      validatedData.name,
      validatedData.phone,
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

