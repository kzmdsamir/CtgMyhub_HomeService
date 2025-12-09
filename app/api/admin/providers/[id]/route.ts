import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const providerId = params.id;
        console.log('API Request for Provider details. ID:', providerId);
        console.log('Session user:', session?.user);

        // Fetch detailed provider information
        const providerResult = await sql.query(`
            SELECT 
                p.*,
                u.name,
                u.phone,
                u.created_at as user_created_at
            FROM providers p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = $1
        `, [providerId]);

        console.log('Provider query result rows:', providerResult.rows.length);

        if (providerResult.rows.length === 0) {
            return NextResponse.json(
                { error: 'Provider not found' },
                { status: 404 }
            );
        }

        const provider = providerResult.rows[0];

        // Fetch services
        const servicesResult = await sql.query(`
            SELECT 
                s.id,
                s.name,
                s.category,
                ps.price_per_hour,
                ps.min_hours,
                ps.description as service_description,
                ps.is_active
            FROM provider_services ps
            JOIN services s ON ps.service_id = s.id
            WHERE ps.provider_id = $1
            ORDER BY s.name
        `, [providerId]);

        // Fetch recent bookings
        const bookingsResult = await sql.query(`
            SELECT 
                b.id,
                b.date,
                b.hours,
                b.total_amount,
                b.status,
                b.created_at,
                s.name as service_name,
                u.name as customer_name,
                u.phone as customer_phone
            FROM bookings b
            JOIN services s ON b.service_id = s.id
            JOIN users u ON b.user_id = u.id
            WHERE b.provider_id = $1
            ORDER BY b.created_at DESC
            LIMIT 20
        `, [providerId]);

        // Fetch reviews
        const reviewsResult = await sql.query(`
            SELECT 
                r.id,
                r.rating,
                r.comment,
                r.created_at,
                b.id as booking_id,
                u.name as customer_name
            FROM reviews r
            JOIN bookings b ON r.booking_id = b.id
            JOIN users u ON b.user_id = u.id
            WHERE b.provider_id = $1
            ORDER BY r.created_at DESC
        `, [providerId]);

        // Calculate statistics
        const statsResult = await sql.query(`
            SELECT 
                COUNT(*) as total_bookings,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
                COUNT(CASE WHEN status = 'requested' THEN 1 END) as pending_bookings,
                COUNT(CASE WHEN status IN ('accepted', 'in_progress') THEN 1 END) as active_bookings,
                COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
                COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue
            FROM bookings
            WHERE provider_id = $1
        `, [providerId]);

        return NextResponse.json({
            provider: {
                ...provider,
                services: servicesResult.rows,
                bookings: bookingsResult.rows,
                reviews: reviewsResult.rows,
                stats: statsResult.rows[0]
            }
        });
    } catch (error) {
        console.error('Admin provider detail API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const providerId = params.id;

        // Check if provider exists
        const providerResult = await sql.query(
            'SELECT user_id FROM providers WHERE id = $1',
            [providerId]
        );

        if (providerResult.rows.length === 0) {
            return NextResponse.json(
                { error: 'Provider not found' },
                { status: 404 }
            );
        }

        const userId = providerResult.rows[0].user_id;

        // Delete the user (this will cascade delete the provider and all related data)
        await sql.query('DELETE FROM users WHERE id = $1', [userId]);

        return NextResponse.json({
            success: true,
            message: 'Provider removed successfully'
        });
    } catch (error) {
        console.error('Admin provider delete API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const providerId = params.id;
        const body = await req.json();
        const { is_verified } = body;

        if (typeof is_verified !== 'boolean') {
            return NextResponse.json(
                { error: 'is_verified must be a boolean' },
                { status: 400 }
            );
        }

        await sql.query(
            'UPDATE providers SET is_verified = $1 WHERE id = $2',
            [is_verified, providerId]
        );

        return NextResponse.json({
            success: true,
            message: `Provider ${is_verified ? 'verified' : 'unverified'} successfully`
        });
    } catch (error) {
        console.error('Admin provider update API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
