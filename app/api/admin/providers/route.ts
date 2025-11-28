import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const result = await sql.query(`
      SELECT 
        p.id,
        p.rating,
        p.jobs_done,
        p.is_verified,
        p.created_at,
        u.name,
        u.phone
      FROM providers p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);

        return NextResponse.json({
            providers: result.rows,
        });
    } catch (error) {
        console.error('Admin providers API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
