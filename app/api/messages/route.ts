import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';

// GET messages for a booking
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const url = new URL(request.url);
        const bookingId = url.searchParams.get('bookingId');

        if (!bookingId) {
            return NextResponse.json({ error: 'Booking ID required' }, { status: 400 });
        }

        const [messages] = await sql.query(`
      SELECT m.*, 
             u.name as senderName
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.booking_id = ?
      ORDER BY m.created_at ASC
    `, [bookingId]);

        return NextResponse.json({ messages });
    } catch (error: any) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST a new message
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { bookingId, message } = body;

        if (!bookingId || !message?.trim()) {
            return NextResponse.json({ error: 'Booking ID and message are required' }, { status: 400 });
        }

        // Get user ID
        const [userRows] = await sql.query('SELECT id FROM users WHERE phone = ?', [session.user.email]);
        if (!userRows || userRows.length === 0) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }
        const userId = userRows[0].id;

        // Get booking details to find receiver
        const [bookingRows] = await sql.query(`
      SELECT b.user_id as customer_id, pr.user_id as provider_id
      FROM bookings b
      JOIN providers pr ON b.provider_id = pr.id
      WHERE b.id = ?
    `, [bookingId]);

        if (!bookingRows || bookingRows.length === 0) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
        }

        const booking = bookingRows[0];
        const receiverId = userId === booking.customer_id ? booking.provider_id : booking.customer_id;

        // Insert message
        await sql.query(`
      INSERT INTO messages (booking_id, sender_id, receiver_id, message)
      VALUES (?, ?, ?, ?)
    `, [bookingId, userId, receiverId, message.trim()]);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
