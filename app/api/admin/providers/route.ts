import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Fetch comprehensive provider data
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

        console.log('Fetched providers from DB:', result.rows.length);
        console.log('First provider:', result.rows[0]);

        // Fetch services for each provider
        const providersWithServices = await Promise.all(
            result.rows.map(async (provider: any) => {
                try {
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
                        WHERE ps.provider_id = $1 AND ps.is_active = TRUE
                        ORDER BY s.name
                    `, [provider.id]);

                    return {
                        ...provider,
                        services: servicesResult.rows,
                        stats: {
                            total_bookings: parseInt(provider.total_bookings) || 0,
                            completed_bookings: parseInt(provider.completed_bookings) || 0,
                            pending_bookings: parseInt(provider.pending_bookings) || 0,
                            active_bookings: parseInt(provider.active_bookings) || 0,
                            total_revenue: parseFloat(provider.total_revenue) || 0,
                            services_count: parseInt(provider.services_count) || 0,
                            avg_review_rating: parseFloat(provider.avg_review_rating) || 0
                        }
                    };
                } catch (error) {
                    console.error(`Error fetching services for provider ${provider.id}:`, error);
                    // Return provider without services if there's an error
                    return {
                        ...provider,
                        services: [],
                        stats: {
                            total_bookings: parseInt(provider.total_bookings) || 0,
                            completed_bookings: parseInt(provider.completed_bookings) || 0,
                            pending_bookings: parseInt(provider.pending_bookings) || 0,
                            active_bookings: parseInt(provider.active_bookings) || 0,
                            total_revenue: parseFloat(provider.total_revenue) || 0,
                            services_count: parseInt(provider.services_count) || 0,
                            avg_review_rating: parseFloat(provider.avg_review_rating) || 0
                        }
                    };
                }
            })
        );

        console.log('Providers with services:', providersWithServices.length);

        // Calculate overall statistics
        const totalProviders = providersWithServices.length;
        const verifiedProviders = providersWithServices.filter(p => p.is_verified).length;
        const pendingVerifications = totalProviders - verifiedProviders;
        const totalJobsCompleted = providersWithServices.reduce((sum, p) => sum + (parseInt(p.jobs_done) || 0), 0);
        const totalRevenue = providersWithServices.reduce((sum, p) => sum + (parseFloat(p.stats.total_revenue) || 0), 0);
        const activeBookings = providersWithServices.reduce((sum, p) => sum + (parseInt(p.stats.active_bookings) || 0), 0);

        // Safe JSON serialization to handle BigInt
        const responseData = {
            providers: providersWithServices,
            statistics: {
                total_providers: totalProviders,
                verified_providers: verifiedProviders,
                pending_verifications: pendingVerifications,
                total_jobs_completed: totalJobsCompleted,
                total_revenue: totalRevenue,
                active_bookings: activeBookings
            }
        };

        const jsonResponse = JSON.stringify(responseData, (key, value) =>
            typeof value === 'bigint'
                ? value.toString()
                : value
        );

        return new NextResponse(jsonResponse, {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Admin providers API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user as any)?.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { action, providerId } = body;

        if (!providerId) {
            return NextResponse.json(
                { error: 'Provider ID is required' },
                { status: 400 }
            );
        }

        switch (action) {
            case 'verify':
                await sql.query(
                    'UPDATE providers SET is_verified = TRUE WHERE id = $1',
                    [providerId]
                );
                return NextResponse.json({ success: true, message: 'Provider verified successfully' });

            case 'unverify':
                await sql.query(
                    'UPDATE providers SET is_verified = FALSE WHERE id = $1',
                    [providerId]
                );
                return NextResponse.json({ success: true, message: 'Provider unverified successfully' });

            default:
                return NextResponse.json(
                    { error: 'Invalid action' },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error('Admin provider action error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
