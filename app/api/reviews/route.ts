import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { createReviewSchema } from '@/lib/validation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = parseInt((session.user as any).id, 10);
        const body = await request.json();
        const validatedData = createReviewSchema.parse(body);

        // Check if booking exists and belongs to user
        const bookingResult = await sql.query(`
      SELECT b.*, b.user_id, b.status
      FROM bookings b
      WHERE b.id = ?
    `, [validatedData.bookingId]);

        if (bookingResult.rows.length === 0) {
            return NextResponse.json(
                { error: 'Booking not found' },
                { status: 404 }
            );
        }

        const booking = bookingResult.rows[0];

        // Check if booking belongs to user
        if (booking.user_id !== userId) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 403 }
            );
        }

        // Check if booking is completed
        if (booking.status !== 'completed') {
            return NextResponse.json(
                { error: 'Can only review completed bookings' },
                { status: 400 }
            );
        }

        // Check if review already exists
        const existingReview = await sql.query(`
      SELECT id FROM reviews WHERE booking_id = ?
    `, [validatedData.bookingId]);

        if (existingReview.rows.length > 0) {
            return NextResponse.json(
                { error: 'Review already exists for this booking' },
                { status: 400 }
            );
        }

        // Create review (MySQL doesn't support RETURNING)
        await sql.query(`
      INSERT INTO reviews (booking_id, rating, comment)
      VALUES (?, ?, ?)
    `, [validatedData.bookingId, validatedData.rating, validatedData.comment || null]);

        // Manually update provider rating since trigger is removed/unreliable
        // 1. Get total rating and count for the provider of this booking
        const ratingStats = await sql.query(`
      SELECT 
        COUNT(*) as count, 
        AVG(r.rating) as avg_rating
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      WHERE b.provider_id = ?
    `, [booking.provider_id]);

        const { count, avg_rating } = ratingStats.rows[0];

        // 2. Update provider table
        await sql.query(`
      UPDATE providers 
      SET rating = ?, jobs_done = ?
      WHERE id = ?
    `, [avg_rating || 0, count || 0, booking.provider_id]);

        // Get the inserted review
        const reviewResult = await sql.query(`
      SELECT * FROM reviews WHERE booking_id = ?
    `, [validatedData.bookingId]);

        return NextResponse.json({
            review: {
                id: reviewResult.rows[0].id,
                bookingId: reviewResult.rows[0].booking_id,
                rating: reviewResult.rows[0].rating,
                comment: reviewResult.rows[0].comment,
                createdAt: reviewResult.rows[0].created_at,
            },
        });

    } catch (error: any) {
        if (error.name === 'ZodError') {
            return NextResponse.json(
                { error: 'Validation error', details: error.errors },
                { status: 400 }
            );
        }

        // Check for unique constraint violation (MySQL error code)
        if (error.code === 'ER_DUP_ENTRY' || error.code === 1062) {
            return NextResponse.json(
                { error: 'Review already exists for this booking' },
                { status: 400 }
            );
        }

        console.error('Review creation error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
