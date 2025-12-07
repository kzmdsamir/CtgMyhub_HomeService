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

    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '7d';

    // Calculate date range
    let days = 7;
    if (period === '30d') days = 30;
    else if (period === '90d') days = 90;

    // Fetch daily analytics from REAL bookings data
    // We aggregate bookings by date to get real trends
    const analyticsResult = await sql.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as bookings_count,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_bookings,
        COUNT(DISTINCT provider_id) as active_providers,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
        0 as new_users
      FROM bookings
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `, [days]);

    // Fetch total stats
    const totalBookingsResult = await sql.query(`
      SELECT COUNT(*) as total FROM bookings
    `);

    const totalProvidersResult = await sql.query(`
      SELECT COUNT(*) as total FROM providers
    `);

    const totalUsersResult = await sql.query(`
      SELECT COUNT(*) as total FROM users
    `);

    const totalRevenueResult = await sql.query(`
      SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE status = 'completed'
    `);

    // Fetch recent bookings
    const recentBookingsResult = await sql.query(`
      SELECT 
        b.id,
        b.status,
        b.total_amount as total_price,
        b.created_at,
        u.name as customer_name,
        u.phone as customer_phone,
        s.name as service_name,
        p.id as provider_id,
        pu.name as provider_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      JOIN users pu ON p.user_id = pu.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    // Fetch Top Services
    const topServicesResult = await sql.query(`
      SELECT 
        s.name, 
        COUNT(b.id) as value
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      WHERE b.status = 'completed'
      GROUP BY s.id, s.name
      ORDER BY value DESC
      LIMIT 5
    `);

    return NextResponse.json({
      analytics: analyticsResult.rows,
      totals: {
        bookings: totalBookingsResult.rows[0]?.total || 0,
        providers: totalProvidersResult.rows[0]?.total || 0,
        users: totalUsersResult.rows[0]?.total || 0,
        revenue: parseFloat(totalRevenueResult.rows[0]?.total || 0),
      },
      recentBookings: recentBookingsResult.rows,
      topServices: topServicesResult.rows,
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
