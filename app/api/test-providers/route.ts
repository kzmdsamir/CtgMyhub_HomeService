import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Test the exact same query as admin endpoint
        const result = await sql.query(`
            SELECT 
                p.id,
                p.rating,
                p.jobs_done,
                p.is_verified,
                p.created_at,
                p.description,
                p.district,
                p.division,
                p.address,
                u.name,
                u.phone,
                u.id as user_id,
                -- Count of services offered
                (SELECT COUNT(*) FROM provider_services ps WHERE ps.provider_id = p.id AND ps.is_active = TRUE) as services_count,
                -- Total bookings
                (SELECT COUNT(*) FROM bookings b WHERE b.provider_id = p.id) as total_bookings,
                -- Completed bookings
                (SELECT COUNT(*) FROM bookings b WHERE b.provider_id = p.id AND b.status = 'completed') as completed_bookings,
                -- Pending bookings
                (SELECT COUNT(*) FROM bookings b WHERE b.provider_id = p.id AND b.status = 'requested') as pending_bookings,
                -- Active bookings (accepted or in_progress)
                (SELECT COUNT(*) FROM bookings b WHERE b.provider_id = p.id AND b.status IN ('accepted', 'in_progress')) as active_bookings,
                -- Total revenue
                (SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b WHERE b.provider_id = p.id AND b.status = 'completed') as total_revenue,
                -- Average rating from reviews
                (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r JOIN bookings b ON r.booking_id = b.id WHERE b.provider_id = p.id) as avg_review_rating
            FROM providers p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        `);

        return NextResponse.json({
            success: true,
            count: result.rows.length,
            providers: result.rows
        });
    } catch (error: any) {
        return NextResponse.json({
            success: false,
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
