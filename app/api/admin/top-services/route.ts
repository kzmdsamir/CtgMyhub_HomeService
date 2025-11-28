import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const result = await sql.query(`
      SELECT 
        s.name as service_name,
        COUNT(*) as bookings_count
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      WHERE b.status = 'completed'
      GROUP BY s.id, s.name
      ORDER BY bookings_count DESC
      LIMIT 5
    `);

        return NextResponse.json({ topServices: result.rows });
    } catch (error) {
        console.error('Top services error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
