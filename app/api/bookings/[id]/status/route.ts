import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { updateBookingStatusSchema } from '@/lib/validation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function PATCH(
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
    const userId = parseInt((session.user as any).id, 10);
    const role = (session.user as any).role;
    
    if (isNaN(bookingId)) {
      return NextResponse.json(
        { error: 'Invalid booking ID' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const validatedData = updateBookingStatusSchema.parse(body);
    
    // Check booking exists and user has permission
    const bookingCheck = await sql.query(`
      SELECT b.*, pr.user_id as provider_user_id
      FROM bookings b
      JOIN providers pr ON b.provider_id = pr.id
      WHERE b.id = ?
    `, [bookingId]);
    
    if (bookingCheck.rows.length === 0) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }
    
    const booking = bookingCheck.rows[0];
    
    // Authorization checks
    if (role === 'admin') {
      // Admins can change any status
    } else if (role === 'provider') {
      // Providers can only update their own bookings
      if (booking.provider_user_id !== userId) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        );
      }
      // Providers can only accept, mark in_progress, or complete
      if (!['accepted', 'in_progress', 'completed'].includes(validatedData.status)) {
        return NextResponse.json(
          { error: 'Invalid status transition for provider' },
          { status: 400 }
        );
      }
    } else {
      // Consumers can only cancel their own bookings
      if (booking.user_id !== userId) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        );
      }
      if (validatedData.status !== 'cancelled') {
        return NextResponse.json(
          { error: 'Consumers can only cancel bookings' },
          { status: 400 }
        );
      }
    }
    
    // Update booking status (MySQL doesn't support RETURNING)
    await sql.query(`
      UPDATE bookings
      SET status = ?, updated_at = NOW()
      WHERE id = ?
    `, [validatedData.status, bookingId]);
    
    // Get updated booking
    const result = await sql.query(`
      SELECT id, status, updated_at FROM bookings WHERE id = ?
    `, [bookingId]);
    
    // Handle payment status based on booking status
    if (validatedData.status === 'completed') {
      // When completed, check if consumer needs to confirm
      // For now, auto-release after completion (can be changed to require consumer confirmation)
      await sql.query(`
        UPDATE transactions
        SET status = 'released',
            provider_payout_amount = amount * 0.95,
            platform_fee = amount * 0.05,
            updated_at = NOW()
        WHERE booking_id = ? AND status = 'holding'
      `, [bookingId]);
    } else if (validatedData.status === 'cancelled') {
      // Handle cancellation refunds
      const hoursUntilService = Math.floor(
        (new Date(booking.date).getTime() - Date.now()) / (1000 * 60 * 60)
      );
      
      if (hoursUntilService > 24) {
        // Full refund
        await sql.query(`
          UPDATE transactions
          SET status = 'refunded', updated_at = NOW()
          WHERE booking_id = ? AND status = 'holding'
        `, [bookingId]);
      } else {
        // 50% refund
        await sql.query(`
          UPDATE transactions
          SET status = 'refunded',
              amount = amount * 0.5,
              updated_at = NOW()
          WHERE booking_id = ? AND status = 'holding'
        `, [bookingId]);
      }
    }
    
    return NextResponse.json({
      booking: {
        id: result.rows[0].id,
        status: result.rows[0].status,
        updatedAt: result.rows[0].updated_at,
      },
    });
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    console.error('Update booking status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

