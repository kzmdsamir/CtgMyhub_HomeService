import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const bookingId = parseInt(params.id, 10);
    
    if (isNaN(bookingId)) {
      return NextResponse.json(
        { error: 'Invalid booking ID' },
        { status: 400 }
      );
    }
    
    const result = await sql.query(`
      SELECT 
        b.*,
        u.name as consumer_name,
        u.phone as consumer_phone,
        s.name as service_name,
        p.name as provider_name,
        pr.rating as provider_rating,
        pr.address as provider_address,
        t.status as payment_status,
        t.amount as payment_amount,
        r.rating as review_rating,
        r.comment as review_comment
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN providers pr ON b.provider_id = pr.id
      JOIN users p ON pr.user_id = p.id
      LEFT JOIN transactions t ON t.booking_id = b.id
      LEFT JOIN reviews r ON r.booking_id = b.id
      WHERE b.id = ?
    `, [bookingId]);
    
    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }
    
    const row = result.rows[0];
    
    return NextResponse.json({
      booking: {
        id: row.id,
        userId: row.user_id,
        providerId: row.provider_id,
        serviceId: row.service_id,
        date: row.date,
        hours: row.hours,
        tasks: row.tasks,
        totalAmount: parseFloat(row.total_amount),
        status: row.status,
        consumerName: row.consumer_name,
        consumerPhone: row.consumer_phone,
        serviceName: row.service_name,
        providerName: row.provider_name,
        providerRating: row.provider_rating ? parseFloat(row.provider_rating) : null,
        providerAddress: row.provider_address,
        paymentStatus: row.payment_status,
        paymentAmount: row.payment_amount ? parseFloat(row.payment_amount) : null,
        reviewRating: row.review_rating,
        reviewComment: row.review_comment,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    });
    
  } catch (error) {
    console.error('Get booking error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

