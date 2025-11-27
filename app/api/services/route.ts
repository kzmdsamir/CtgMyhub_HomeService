import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const result = await sql.query(`
      SELECT id, name, category, created_at
      FROM services
      ORDER BY name
    `);
    
    return NextResponse.json({
      services: result.rows.map((row: any) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        createdAt: row.created_at,
      })),
    });
    
  } catch (error) {
    console.error('Get services error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

