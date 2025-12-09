import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/db';
import { randomUUID } from 'crypto';

export async function GET(request: Request, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const bookingId = parseInt(params.id);
        if (isNaN(bookingId)) {
            return NextResponse.json({ error: 'Invalid booking ID' }, { status: 400 });
        }

        const result = await sql.query(`
            SELECT 
                m.id, m.booking_id, m.sender_id, m.content, m.attachments, m.status, m.created_at,
                u.name as sender_name, u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.booking_id = ?
            ORDER BY m.created_at ASC
        `, [bookingId]);

        return NextResponse.json({
            messages: result.rows.map((row: any) => ({
                id: row.id,
                senderId: row.sender_id,
                senderName: row.sender_name,
                content: row.content,
                attachments: row.attachments,
                status: row.status,
                createdAt: row.created_at,
                role: row.sender_role
            }))
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;

        const bookingId = parseInt(params.id);
        if (isNaN(bookingId)) {
            return NextResponse.json({ error: 'Invalid Booking ID' }, { status: 400 });
        }

        const body = await request.json();
        const { content, attachments } = body;

        const senderId = typeof userId === 'string' ? parseInt(userId) : userId;

        if (!senderId || isNaN(senderId)) {
            return NextResponse.json({ error: 'Invalid Session User ID' }, { status: 500 });
        }

        const messageId = randomUUID();
        const attachmentsJson = JSON.stringify(attachments || []);

        await sql.query(`
            INSERT INTO messages (id, booking_id, sender_id, content, attachments, status)
            VALUES (?, ?, ?, ?, ?, 'sent')
        `, [messageId, bookingId, senderId, content || '', attachmentsJson]);

        return NextResponse.json({
            success: true,
            message: {
                id: messageId,
                booking_id: bookingId,
                sender_id: senderId,
                senderId: senderId,
                senderName: session.user.name,
                content: content || '',
                attachments: attachments || [],
                status: 'sent',
                createdAt: new Date().toISOString(),
                sender_role: (session.user as any).role
            }
        });
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
