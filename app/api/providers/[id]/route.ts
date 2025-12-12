import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const providerId = parseInt(params.id, 10);

    if (isNaN(providerId)) {
      return NextResponse.json(
        { error: 'Invalid provider ID' },
        { status: 400 }
      );
    }

    // Get provider details
    const providerResult = await sql.query(`
      SELECT 
        p.*,
        u.name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `, [providerId]);

    if (providerResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }

    const provider = providerResult.rows[0];

    // Get provider services
    const servicesResult = await sql.query(`
      SELECT 
        ps.*,
        s.name as service_name,
        s.category
      FROM provider_services ps
      JOIN services s ON ps.service_id = s.id
      WHERE ps.provider_id = ? AND ps.is_active = true
      ORDER BY s.name
    `, [providerId]);

    // Get recent reviews
    const reviewsResult = await sql.query(`
      SELECT 
        r.*,
        u.name as reviewer_name,
        b.date as booking_date
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN users u ON b.user_id = u.id
      WHERE b.provider_id = ?
      ORDER BY r.created_at DESC
      LIMIT 10
    `, [providerId]);

    return NextResponse.json({
      provider: {
        id: provider.id,
        userId: provider.user_id,
        name: provider.name,
        description: provider.description,
        rating: parseFloat(provider.rating) || 0,
        jobsDone: provider.jobs_done || 0,
        lat: provider.lat,
        lng: provider.lng,
        address: provider.address,
        profilePicture: provider.profile_picture,
        isVerified: provider.is_verified,
        createdAt: provider.created_at,
        coverImage: provider.cover_image,
      },
      services: servicesResult.rows.map(row => ({
        id: row.id,
        serviceId: row.service_id,
        // Swap name with description if it looks like a subcategory name
        serviceName: (row.description && row.description.length < 50) ? row.description : row.service_name,
        category: row.category,
        pricePerHour: parseFloat(row.price_per_hour),
        description: row.description,
        minHours: row.min_hours,
      })),
      reviews: reviewsResult.rows.map(row => ({
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        reviewerName: row.reviewer_name,
        bookingDate: row.booking_date,
        createdAt: row.created_at,
      })),
    });

  } catch (error) {
    console.error('Get provider error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
